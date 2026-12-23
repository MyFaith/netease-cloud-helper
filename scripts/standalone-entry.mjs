/**
 * 单文件可执行程序的入口。
 *
 * 启动顺序很重要：先把内置的下载器/脚本解压到用户数据目录并设置好环境变量，
 * 再加载 server.mjs，这样任务管理和接口桥接模块拿到的是解压后的真实路径。
 */
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { assets, downloaderFile, downloaderHash, downloadPython } from "./.generated/embedded-assets.mjs";

function defaultDataDir() {
  const home = os.homedir();
  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(home, "AppData", "Roaming"), "netease-cloud-helper");
  }
  if (process.platform === "darwin") {
    return path.join(home, "Library", "Application Support", "netease-cloud-helper");
  }
  return path.join(process.env.XDG_DATA_HOME || path.join(home, ".local", "share"), "netease-cloud-helper");
}

async function writeEmbeddedFile(embeddedPath, destination) {
  const blob = Bun.file(embeddedPath);
  if (existsSync(destination)) {
    try {
      if (blob.size > 0 && statSync(destination).size === blob.size) return;
    } catch {
      // 读不到旧文件就重新写一份
    }
  }
  const temp = `${destination}.part-${process.pid}`;
  await Bun.write(temp, blob);
  renameSync(temp, destination);
}

async function prepareDownloader(dataDir) {
  if (downloaderFile) {
    const binaryName = process.platform === "win32" ? "download_music.exe" : "download_music";
    const directory = path.join(dataDir, "downloaders", downloaderHash || "current");
    mkdirSync(directory, { recursive: true });
    const destination = path.join(directory, binaryName);
    await writeEmbeddedFile(downloaderFile, destination);
    if (process.platform !== "win32") chmodSync(destination, 0o755);
    process.env.DOWNLOADER_EXECUTABLE = destination;
    return;
  }

  // 精简版：只内置脚本，运行时使用本机的 Python 和 musicdl
  const script = await Bun.file(downloadPython).text();
  const destination = path.join(dataDir, "download_music.py");
  let current = "";
  try {
    if (existsSync(destination)) current = readFileSync(destination, "utf8");
  } catch {
    current = "";
  }
  if (current !== script) writeFileSync(destination, script, "utf8");
  process.env.DOWNLOAD_SCRIPT_FILE = destination;
}

async function main() {
  const dataDir = process.env.TASK_DATA_DIR || defaultDataDir();
  mkdirSync(dataDir, { recursive: true });
  process.env.TASK_DATA_DIR = dataDir;

  await prepareDownloader(dataDir);

  const { startApp } = await import("../server.mjs");
  await startApp({ assets });
}

main().catch((error) => {
  console.error(`启动失败：${error?.message || error}`);
  process.exit(1);
});
