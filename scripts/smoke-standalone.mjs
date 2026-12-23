/**
 * 可执行程序自检：启动成品，确认页面、健康检查和内置下载组件都可用。
 * 由 GitHub Actions 在各平台构建完成后调用：
 *   STANDALONE_BIN=release/xxx bun scripts/smoke-standalone.mjs
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const bin = process.env.STANDALONE_BIN ? path.resolve(process.env.STANDALONE_BIN) : "";
if (!bin || !existsSync(bin)) {
  console.error("找不到需要验证的可执行程序");
  process.exit(1);
}

const workDir = mkdtempSync(path.join(os.tmpdir(), "nch-smoke-"));
const port = Number(process.env.SMOKE_PORT || 40000 + Math.floor(Math.random() * 20000));
const base = `http://127.0.0.1:${port}`;

const child = spawn(bin, ["--no-open"], {
  cwd: workDir,
  env: {
    ...process.env,
    PORT: String(port),
    HOST: "127.0.0.1",
    AUTO_OPEN: "false",
    TASK_DATA_DIR: path.join(workDir, "data"),
    HOME: workDir,
    USERPROFILE: workDir
  },
  stdio: ["ignore", "pipe", "pipe"]
});

let logs = "";
let exited = false;
child.stdout.on("data", (chunk) => (logs += chunk));
child.stderr.on("data", (chunk) => (logs += chunk));
child.on("exit", () => (exited = true));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(url, timeoutMs, accept) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    if (exited) throw new Error(`程序提前退出：${lastError?.message || "没有响应"}`);
    try {
      const response = await fetch(url);
      return await accept(response);
    } catch (error) {
      lastError = error;
      await sleep(400);
    }
  }
  throw new Error(`等待 ${url} 超时：${lastError?.message || ""}`);
}

let exitCode = 0;
try {
  await waitFor(`${base}/healthz`, 30000, async (res) => {
    if (!res.ok) throw new Error(`健康检查返回 ${res.status}`);
    return res.text();
  });

  await waitFor(`${base}/`, 10000, async (res) => {
    const type = res.headers.get("content-type") || "";
    const html = await res.text();
    if (!res.ok || !type.includes("text/html") || !html.includes("<div id=\"app\">")) {
      throw new Error(`首页内容不正确（${res.status}）`);
    }
    return html;
  });

  const health = await waitFor(`${base}/api/musicdl/health`, 60000, async (res) => {
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(`下载组件尚未可用：${data.error || res.status}`);
    return data;
  });
  if (health.mode !== "bundled") {
    throw new Error("下载组件没有内置到可执行文件中");
  }

  console.log("可执行程序自检通过：页面与内置下载组件均可用。");
} catch (error) {
  exitCode = 1;
  console.error(`自检失败：${error?.message || error}`);
  console.error(logs);
} finally {
  child.kill();
  await sleep(500);
  try {
    rmSync(workDir, { recursive: true, force: true });
  } catch {
    // 清理失败不影响结果
  }
}
process.exit(exitCode);
