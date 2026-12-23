import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));

/**
 * 下载组件的调用方式：
 * - 设置了 DOWNLOADER_EXECUTABLE（单文件版启动时解压出来的内置下载器）时直接运行该程序；
 * - 否则回退到本机 Python + download_music.py，便于源码方式运行和调试。
 */
export function getDownloaderMode() {
  return process.env.DOWNLOADER_EXECUTABLE ? "bundled" : "python";
}

export function getDownloaderPython() {
  return process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
}

export function getDownloadScriptFile() {
  return process.env.DOWNLOAD_SCRIPT_FILE || path.join(SCRIPTS_DIR, "download_music.py");
}

/** 返回 { command, args }，args 只包含传给下载脚本/程序的业务参数 */
export function buildDownloaderCommand(businessArgs = []) {
  const executable = process.env.DOWNLOADER_EXECUTABLE;
  if (executable) {
    return { command: executable, args: [...businessArgs] };
  }
  return {
    command: getDownloaderPython(),
    args: ["-u", getDownloadScriptFile(), ...businessArgs]
  };
}

/** 检查下载组件是否可用；内置可执行文件只做一次 --help 启动校验 */
export function checkDownloaderHealth() {
  return new Promise((resolve) => {
    const bundled = Boolean(process.env.DOWNLOADER_EXECUTABLE);
    const command = bundled ? process.env.DOWNLOADER_EXECUTABLE : getDownloaderPython();
    const args = bundled
      ? ["--help"]
      : ["-c", "import musicdl; print(getattr(musicdl, '__version__', 'ok'))"];
    let child;
    try {
      child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    } catch (err) {
      resolve({ ok: false, error: err.message, mode: getDownloaderMode() });
      return;
    }
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ ...result, mode: getDownloaderMode() });
    };
    // 内置下载器首次启动需要解包，给它留足时间
    const timer = setTimeout(() => {
      try {
        child.kill("SIGKILL");
      } catch {
        // ignore
      }
      finish({ ok: false, error: "下载组件响应超时" });
    }, bundled ? 30_000 : 15_000);
    timer.unref?.();
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (err) => finish({ ok: false, error: err.message }));
    child.on("close", (code) => {
      if (code === 0) {
        finish({ ok: true, version: bundled ? "内置" : stdout.trim() || "ok" });
      } else {
        finish({ ok: false, error: stderr.trim() || `下载组件异常退出（${code}）` });
      }
    });
  });
}
