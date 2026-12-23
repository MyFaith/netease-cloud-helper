#!/usr/bin/env bun
/**
 * 构建单文件可执行程序（内嵌网页、接口服务、下载器）。
 *
 * 用法：
 *   bun run build:standalone
 *   bun run build:standalone -- --target bun-windows-x64
 *   bun run build:standalone -- --outfile release/custom-name
 *   bun run build:standalone -- --no-bundled-downloader
 *
 * 默认会自动使用 .build/downloader 下的下载器可执行文件（先运行 bun run build:downloader）；
 * 找不到时仍可构建，但成品需要目标电脑装有 Python 3 和 musicdl。
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPTS_DIR, "..");
const DIST_DIR = path.join(ROOT, "dist");
const GENERATED_DIR = path.join(SCRIPTS_DIR, ".generated");
const ENTRY = path.join(SCRIPTS_DIR, "standalone-entry.mjs");

function fail(message) {
  console.error(message);
  process.exit(1);
}

function runBun(args, description) {
  const result = spawnSync(process.execPath, args, { cwd: ROOT, stdio: "inherit" });
  if (result.error) fail(`${description}失败：${result.error.message}`);
  if (result.status !== 0) fail(`${description}失败`);
}

function runCommand(command, args, description) {
  const result = spawnSync(command, args, { cwd: ROOT, stdio: "inherit" });
  if (result.error) fail(`${description}失败：${result.error.message}`);
  if (result.status !== 0) fail(`${description}失败`);
}

function parseArgs(argv) {
  const options = { target: null, outfile: null, embedDownloader: true };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--") continue;
    if (arg === "--target") options.target = argv[++i];
    else if (arg.startsWith("--target=")) options.target = arg.slice("--target=".length);
    else if (arg === "--outfile") options.outfile = argv[++i];
    else if (arg.startsWith("--outfile=")) options.outfile = arg.slice("--outfile=".length);
    else if (arg === "--no-bundled-downloader") options.embedDownloader = false;
    else if (arg === "--help" || arg === "-h") {
      console.log("用法：bun run build:standalone -- [--target bun-<系统>-<架构>] [--outfile 输出文件] [--no-bundled-downloader]");
      process.exit(0);
    } else fail(`不认识的参数：${arg}`);
  }
  return options;
}

function parseTarget(target) {
  const match = /^bun-([a-z]+)-([a-z0-9]+)$/.exec(target);
  if (!match) fail(`不支持的目标平台：${target}（示例：bun-windows-x64、bun-linux-arm64、bun-darwin-arm64）`);
  const platform = match[1];
  const arch = match[2];
  if (!["windows", "linux", "darwin"].includes(platform)) fail(`不支持的目标系统：${platform}`);
  if (!["x64", "arm64"].includes(arch)) fail(`不支持的架构：${arch}`);
  return {
    target,
    platform,
    arch,
    osLabel: platform === "darwin" ? "macos" : platform,
    ext: platform === "windows" ? ".exe" : ""
  };
}

function walk(dir, baseDir = dir, list = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, baseDir, list);
    else if (entry.isFile()) list.push(path.relative(baseDir, full).split(path.sep).join("/"));
  }
  return list;
}

function importPath(fromDir, file) {
  const relative = path.relative(fromDir, file).split(path.sep).join("/");
  return relative.startsWith(".") ? relative : `./${relative}`;
}

function binaryFormat(file) {
  const header = readFileSync(file).subarray(0, 4).toString("hex");
  if (header.startsWith("4d5a")) return "windows";
  if (header === "7f454c46") return "linux";
  if (["cffaedfe", "cefaedfe", "cafebabe", "bebafeca"].includes(header)) return "darwin";
  return "unknown";
}

function resolveDownloader(targetInfo) {
  const explicit = process.env.DOWNLOADER_BINARY;
  const defaultFile = path.join(ROOT, ".build", "downloader", targetInfo.platform === "windows" ? "download_music.exe" : "download_music");
  const file = explicit || defaultFile;
  if (!existsSync(file)) {
    if (explicit) fail(`DOWNLOADER_BINARY 指向的文件不存在：${explicit}`);
    return null;
  }
  const format = binaryFormat(file);
  if (format !== targetInfo.platform) {
    fail(
      `下载组件（${file}）不是 ${targetInfo.osLabel} 平台的可执行文件。请在对应的系统上重新运行 bun run build:downloader，或取消 --target 后只构建本机版本。`
    );
  }
  return file;
}

function writeGeneratedModule(targetInfo, downloader) {
  mkdirSync(GENERATED_DIR, { recursive: true });
  const distFiles = walk(DIST_DIR);
  if (!distFiles.includes("index.html")) fail("还没有网页构建结果，请先执行 bun run build。");

  const lines = ["// 本文件由 scripts/build-standalone.mjs 自动生成，请勿手动编辑。", ""];
  distFiles.forEach((file, index) => {
    const absolute = path.join(DIST_DIR, ...file.split("/"));
    lines.push(`import asset${index} from ${JSON.stringify(importPath(GENERATED_DIR, absolute))} with { type: "file" };`);
  });
  lines.push(`import downloadPython from ${JSON.stringify(importPath(GENERATED_DIR, path.join(SCRIPTS_DIR, "download_music.py")))} with { type: "file" };`);

  let hash = "";
  if (downloader) {
    hash = createHash("sha256").update(readFileSync(downloader)).digest("hex").slice(0, 12);
    lines.push(`import downloaderFile from ${JSON.stringify(importPath(GENERATED_DIR, downloader))} with { type: "file" };`);
  } else {
    lines.push("const downloaderFile = null;");
  }

  lines.push("", "export const assets = {");
  distFiles.forEach((file, index) => {
    lines.push(`  ${JSON.stringify("/" + file)}: asset${index},`);
  });
  lines.push("};", `export const downloaderHash = ${JSON.stringify(hash)};`, "export { downloaderFile, downloadPython };", "");

  const outFile = path.join(GENERATED_DIR, "embedded-assets.mjs");
  writeFileSync(outFile, lines.join("\n"), "utf8");
  return { outFile, assetCount: distFiles.length };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const hostPlatform = process.platform === "win32" ? "windows" : process.platform;
  const targetInfo = parseTarget(options.target || `bun-${hostPlatform}-${process.arch}`);

  console.log("1/4 构建网页页面…");
  runBun(["run", "build"], "构建网页页面");

  console.log("2/4 整理接口模块清单…");
  runBun(["run", "generate:ncm"], "整理接口模块清单");

  console.log("3/4 收集内置文件…");
  const downloader = options.embedDownloader ? resolveDownloader(targetInfo) : null;
  if (!downloader) {
    console.warn("提示：没有找到内置下载组件，将构建依赖本机 Python 和 musicdl 的精简版本。");
    console.warn("      如需完整单文件版，请先运行：bun run build:downloader");
  }
  const { assetCount } = writeGeneratedModule(targetInfo, downloader);

  const outfile = path.resolve(ROOT, options.outfile || `release/netease-cloud-helper-${targetInfo.osLabel}-${targetInfo.arch}${targetInfo.ext}`);
  mkdirSync(path.dirname(outfile), { recursive: true });

  console.log(`4/4 生成可执行程序（${targetInfo.target}）…`);
  runBun(
    ["build", ENTRY, "--compile", "--outfile", outfile, "--target", targetInfo.target],
    "生成可执行程序"
  );

  if (targetInfo.platform === "darwin") {
    if (process.platform !== "darwin") fail("macOS 可执行程序需要在 macOS 上构建并签名。");
    console.log("正在为 macOS 可执行程序签名…");
    runCommand("codesign", ["--force", "--sign", "-", outfile], "签名可执行程序");
    runCommand("codesign", ["--verify", "--strict", "--verbose=2", outfile], "校验可执行程序签名");
  }

  const size = statSync(outfile).size / 1024 / 1024;
  console.log("");
  console.log("构建完成：");
  console.log(`  文件：${path.relative(ROOT, outfile)}`);
  console.log(`  大小：${size.toFixed(1)} MB`);
  console.log(`  内置页面文件：${assetCount} 个`);
  console.log(`  内置下载组件：${downloader ? "有" : "无（精简版，需要本机 Python）"}`);
}

main();
