#!/usr/bin/env bun
/**
 * 把 scripts/download_music.py 冻结成独立的下载器可执行文件，供单文件版内置使用。
 *
 * 需要本机 Python 环境已安装：pip install pyinstaller musicdl
 * 可用 PYTHON_BIN 指定 Python，例如 Windows 上使用 PYTHON_BIN=python。
 */
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPTS_DIR, "..");
const PYTHON_BIN = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
const BUILD_DIR = path.join(ROOT, ".build");
const DIST_DIR = path.join(BUILD_DIR, "downloader");
const WORK_DIR = path.join(BUILD_DIR, "pyinstaller", "work");
const SPEC_DIR = path.join(BUILD_DIR, "pyinstaller");

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, PYTHONUTF8: "1" }
  });
  if (result.error) {
    console.error(`无法运行 ${command}：${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// 先确认构建环境齐全，给出明确的处理办法
run(PYTHON_BIN, ["-c", "import PyInstaller, musicdl"]);

run(PYTHON_BIN, [
  "-m",
  "PyInstaller",
  "--onefile",
  "--noconfirm",
  "--name",
  "download_music",
  "--collect-all",
  "musicdl",
  "--paths",
  SCRIPTS_DIR,
  "--distpath",
  DIST_DIR,
  "--workpath",
  WORK_DIR,
  "--specpath",
  SPEC_DIR,
  path.join(SCRIPTS_DIR, "download_music.py")
]);

const output = path.join(DIST_DIR, process.platform === "win32" ? "download_music.exe" : "download_music");
if (!existsSync(output)) {
  console.error(`构建结束但没有找到下载组件：${output}`);
  process.exit(1);
}
console.log(`下载组件已生成：${path.relative(ROOT, output)}（${(statSync(output).size / 1024 / 1024).toFixed(1)} MB）`);
