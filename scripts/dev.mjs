#!/usr/bin/env bun
/**
 * 开发环境启动脚本：一条命令同时拉起接口服务和页面
 *
 *   bun run dev              接口服务 + 页面
 *   bun run dev:web          只起页面（接口按 VITE_API_TARGET 找）
 *   bun run dev:api          只起接口服务
 *
 * 可选参数：
 *   --port <n>       页面端口（默认交给 vite 自己挑）
 *   --api-port <n>   接口端口（默认 3000，也可用 API_PORT 环境变量）
 *
 * 行为约定：
 *   - 端口上已经跑着接口服务时直接复用，不会重复启动
 *   - 项目里装了 NeteaseCloudMusicApi 就用本地的，没装则用 bunx 拉取（首次会下载一次）
 *   - Ctrl+C 会一起关掉两个进程，不会留下孤儿进程
 */

import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWindows = process.platform === "win32";

const argv = process.argv.slice(2);

function readFlag(name) {
  const index = argv.indexOf(name);
  if (index === -1) return null;
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) return null;
  return value;
}

const flags = new Set(argv.filter((item) => item.startsWith("--")));
const onlyApi = flags.has("--api-only");
const onlyWeb = flags.has("--web-only");
const apiPort = Number(readFlag("--api-port") || process.env.API_PORT || 3000);
const webPort = readFlag("--port");
const apiTarget = process.env.VITE_API_TARGET || `http://127.0.0.1:${apiPort}`;

const COLORS = {
  api: "\u001b[36m", // 青
  web: "\u001b[35m", // 紫
  dim: "\u001b[2m",
  reset: "\u001b[0m"
};

function log(label, message) {
  const color = COLORS[label] || "";
  process.stdout.write(`${color}[${label}]${COLORS.reset} ${message}\n`);
}

function info(message) {
  process.stdout.write(`${COLORS.dim}${message}${COLORS.reset}\n`);
}

/** 端口是否已经有人占着（不管是不是我们的接口服务） */
function isPortBusy(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    const finish = (result) => {
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(600);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });
}

/** 优先用项目里安装的版本，找不到再走 npx */
function resolveApiCommand() {
  const pkgDir = path.join(ROOT, "node_modules", "NeteaseCloudMusicApi");
  const pkgFile = path.join(pkgDir, "package.json");

  if (existsSync(pkgFile)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgFile, "utf8"));
      const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.[pkg.name] || Object.values(pkg.bin || {})[0];
      if (bin) {
        return {
          command: process.execPath,
          args: [path.join(pkgDir, bin)],
          note: "本地安装版本"
        };
      }
    } catch {
      // 读不出来就退回 npx
    }
  }

  const spec = process.env.NETEASE_API_SPEC || "NeteaseCloudMusicApi@4";
  return {
    command: isWindows ? "bunx.exe" : "bunx",
    args: ["--bun", spec],
    note: "bunx 版本（首次会自动下载）"
  };
}

const children = [];
let shuttingDown = false;

/**
 * 结束子进程时要连它派生出来的孙子进程一起收掉，
 * 否则 npx 这类包装进程会把真正的服务留成孤儿。
 */
function killTree(child, signal) {
  if (!child.pid) return;
  if (isWindows) {
    child.kill(signal);
    return;
  }
  try {
    process.kill(-child.pid, signal);
  } catch {
    try {
      child.kill(signal);
    } catch {
      // 进程已经没了，忽略
    }
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  children.forEach((child) => killTree(child, "SIGTERM"));
  // 给进程一点收尾时间，超时再强杀
  setTimeout(() => {
    children.forEach((child) => killTree(child, "SIGKILL"));
    process.exit(code);
  }, 600).unref();
  setTimeout(() => process.exit(code), 1800).unref();
}

function start(label, command, args, extraEnv = {}) {
  const child = spawn(command, args, {
    cwd: ROOT,
    env: { ...process.env, ...extraEnv },
    stdio: ["ignore", "pipe", "pipe"],
    shell: isWindows,
    // 自成进程组，退出时才能整组收掉
    detached: !isWindows
  });

  const write = (chunk) => {
    String(chunk)
      .split(/\r?\n/)
      .filter((line) => line.trim())
      .forEach((line) => log(label, line));
  };

  child.stdout.on("data", write);
  child.stderr.on("data", write);

  child.on("exit", (code, signal) => {
    if (shuttingDown) return;
    if (signal) return;
    if (code && code !== 0) {
      log(label, `进程退出了（code ${code}），一起关掉`);
      shutdown(1);
    }
  });

  children.push(child);
  return child;
}

async function main() {
  if (!onlyWeb) {
    const busy = await isPortBusy(apiPort);
    if (busy) {
      info(`· 端口 ${apiPort} 上已经有服务在跑，直接复用；页面会连到 ${apiTarget}`);
    } else {
      const { command, args, note } = resolveApiCommand();
      info(`· 启动接口服务（${note}）：http://127.0.0.1:${apiPort}`);
      start("api", command, args, { PORT: String(apiPort) });
    }
  }

  if (!onlyApi) {
    const viteBin = path.join(ROOT, "node_modules", "vite", "bin", "vite.js");
    const args = [viteBin];
    if (webPort) args.push("--port", String(webPort), "--strictPort");
    info("· 启动页面开发服务器");
    start("web", process.execPath, args, { VITE_API_TARGET: apiTarget });
  }

  if (onlyApi && !children.length) {
    info("接口服务已经在外边跑着了，这里就不重复启动。");
    process.exit(0);
  }
}

process.on("SIGINT", () => {
  info("收到退出信号，正在关闭…");
  shutdown(0);
});
process.on("SIGTERM", () => shutdown(0));
process.on("exit", () => {
  children.forEach((child) => killTree(child, "SIGTERM"));
});

main().catch((error) => {
  process.stderr.write(`启动失败：${error.message}\n`);
  shutdown(1);
});
