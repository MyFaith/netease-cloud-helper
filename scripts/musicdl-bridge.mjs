import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createReadStream, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const DOWNLOAD_SCRIPT = path.join(SCRIPTS_DIR, "download_music.py");
const PYTHON_BIN = process.env.PYTHON_BIN || "python3";

const jobs = new Map();
const JOB_TTL_MS = 10 * 60 * 1000;

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("请求体过大"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("请求参数不是合法的 JSON"));
      }
    });
    req.on("error", reject);
  });
}

function checkHealth() {
  return new Promise((resolve) => {
    const child = spawn(PYTHON_BIN, ["-c", "import musicdl; print(getattr(musicdl, '__version__', 'ok'))"], {
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (err) => resolve({ ok: false, error: err.message }));
    child.on("close", (code) => {
      if (code === 0) resolve({ ok: true, version: stdout.trim() });
      else resolve({ ok: false, error: stderr.trim() || `python exited with ${code}` });
    });
  });
}

function cleanupJob(jobId) {
  const job = jobs.get(jobId);
  if (!job) return;
  if (job.ttlTimer) clearTimeout(job.ttlTimer);
  if (job.child && !job.child.killed) {
    try {
      job.child.kill("SIGTERM");
    } catch {
      // ignore
    }
  }
  for (const res of job.listeners) {
    if (!res.writableEnded) res.end();
  }
  job.listeners.clear();
  if (job.tmpDir) {
    try {
      rmSync(job.tmpDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
    job.tmpDir = "";
  }
  jobs.delete(jobId);
}

function broadcastJobEvent(job, eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of job.listeners) {
    if (!res.writableEnded) res.write(frame);
  }
}

function startDownloadJob({ title, artist, duration }) {
  const jobId = randomUUID();
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "musicdl-"));
  const args = [
    DOWNLOAD_SCRIPT,
    "--title",
    String(title || ""),
    "--artist",
    String(artist || ""),
    "--duration",
    String(Number(duration) || 0),
    "--outdir",
    tmpDir
  ];

  const child = spawn(PYTHON_BIN, args, { stdio: ["ignore", "pipe", "pipe"] });
  const job = {
    id: jobId,
    status: "running",
    stage: "searching",
    progress: 0,
    text: "正在初始化音源搜索…",
    tmpDir,
    child,
    result: null,
    error: "",
    listeners: new Set(),
    ttlTimer: setTimeout(() => cleanupJob(jobId), JOB_TTL_MS).unref()
  };
  jobs.set(jobId, job);

  let stdout = "";
  let stderr = "";
  let stderrBuf = "";

  child.stdout.on("data", (chunk) => {
    stdout += chunk;
  });

  child.stderr.on("data", (chunk) => {
    const str = String(chunk);
    stderr += str;
    stderrBuf += str;
    const lines = stderrBuf.split(/\r?\n/);
    stderrBuf = lines.pop() || "";
    for (const line of lines) {
      if (!line.startsWith("PROGRESS:")) continue;
      try {
        const evt = JSON.parse(line.slice("PROGRESS:".length));
        job.stage = evt.stage || job.stage;
        job.progress = Number.isFinite(evt.progress) ? evt.progress : job.progress;
        job.text = evt.text || job.text;
        broadcastJobEvent(job, "progress", {
          stage: job.stage,
          progress: job.progress,
          text: job.text
        });
      } catch {
        // ignore malformed progress line
      }
    }
  });

  child.on("error", (err) => {
    if (job.status !== "running") return;
    job.status = "failed";
    job.error = `无法启动 Python 下载器：${err.message}`;
    broadcastJobEvent(job, "failed", { error: job.error });
  });

  child.on("close", (code, signal) => {
    if (job.status !== "running") return;
    if (signal) {
      job.status = "canceled";
      job.error = "已取消";
      broadcastJobEvent(job, "failed", { error: job.error });
      return;
    }

    const lines = stdout
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const lastLine = lines[lines.length - 1];
    try {
      const parsed = lastLine ? JSON.parse(lastLine) : null;
      if (parsed?.ok && parsed.filePath && existsSync(parsed.filePath)) {
        job.status = "ready";
        job.progress = 100;
        job.result = parsed;
        broadcastJobEvent(job, "ready", {
          fileName: parsed.fileName,
          ext: parsed.ext,
          size: parsed.size,
          source: parsed.source
        });
      } else {
        job.status = "failed";
        job.error = parsed?.error || stderr.trim() || `下载器异常退出 (${code})`;
        broadcastJobEvent(job, "failed", { error: job.error });
      }
    } catch {
      job.status = "failed";
      job.error = stderr.trim() || "下载器返回格式异常";
      broadcastJobEvent(job, "failed", { error: job.error });
    }
  });

  return job;
}

function streamJobFile(job, res) {
  const result = job.result;
  if (!result?.filePath || !existsSync(result.filePath)) {
    cleanupJob(job.id);
    sendJson(res, 404, { ok: false, error: "下载文件不存在或已过期" });
    return;
  }

  const stats = statSync(result.filePath);
  res.writeHead(200, {
    "Content-Type": "application/octet-stream",
    "Content-Length": stats.size,
    "Cache-Control": "no-store",
    "X-Musicdl-Filename": encodeURIComponent(result.fileName || path.basename(result.filePath)),
    "X-Musicdl-Ext": String(result.ext || ""),
    "X-Musicdl-Source": encodeURIComponent(String(result.source || "")),
    "X-Musicdl-Song": encodeURIComponent(String(result.songName || "")),
    "X-Musicdl-Artist": encodeURIComponent(String(result.singers || ""))
  });

  const stream = createReadStream(result.filePath);
  const done = () => cleanupJob(job.id);
  stream.on("end", done);
  stream.on("error", done);
  res.on("close", () => {
    if (!res.writableEnded) {
      stream.destroy();
      done();
    }
  });
  stream.pipe(res);
}

/**
 * 处理 /api/musicdl/* 请求；返回 true 表示已处理，false 表示不属于该前缀
 */
export async function handleMusicdlRequest(req, res) {
  const urlPath = (req.url || "/").split("?")[0];
  if (!urlPath.startsWith("/api/musicdl")) return false;

  const subPath = urlPath.slice("/api/musicdl".length) || "/";

  if (req.method === "GET" && subPath === "/health") {
    const status = await checkHealth();
    sendJson(res, status.ok ? 200 : 503, status);
    return true;
  }

  if (req.method === "POST" && subPath === "/jobs") {
    try {
      const body = await readJsonBody(req);
      const title = String(body.title || "").trim();
      const artist = String(body.artist || "").trim();
      const duration = Number(body.duration) || 0;
      if (!title) {
        sendJson(res, 400, { ok: false, error: "缺少歌曲名称" });
        return true;
      }
      const job = startDownloadJob({ title, artist, duration });
      sendJson(res, 201, { ok: true, jobId: job.id });
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error.message || "创建任务失败" });
    }
    return true;
  }

  const eventsMatch = subPath.match(/^\/jobs\/([^/]+)\/events$/);
  if (req.method === "GET" && eventsMatch) {
    const job = jobs.get(eventsMatch[1]);
    if (!job) {
      sendJson(res, 404, { ok: false, error: "任务不存在或已过期" });
      return true;
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no"
    });

    job.listeners.add(res);
    req.on("close", () => job.listeners.delete(res));

    res.write(`event: progress\ndata: ${JSON.stringify({ stage: job.stage, progress: job.progress, text: job.text })}\n\n`);
    if (job.status === "ready") {
      res.write(
        `event: ready\ndata: ${JSON.stringify({
          fileName: job.result.fileName,
          ext: job.result.ext,
          size: job.result.size,
          source: job.result.source
        })}\n\n`
      );
    } else if (job.status === "failed" || job.status === "canceled") {
      res.write(`event: failed\ndata: ${JSON.stringify({ error: job.error })}\n\n`);
    }
    return true;
  }

  const fileMatch = subPath.match(/^\/jobs\/([^/]+)\/file$/);
  if (req.method === "GET" && fileMatch) {
    const job = jobs.get(fileMatch[1]);
    if (!job) {
      sendJson(res, 404, { ok: false, error: "任务不存在或已过期" });
      return true;
    }
    if (job.status !== "ready") {
      sendJson(res, 409, { ok: false, error: "文件尚未准备就绪" });
      return true;
    }
    streamJobFile(job, res);
    return true;
  }

  const deleteMatch = subPath.match(/^\/jobs\/([^/]+)$/);
  if (req.method === "DELETE" && deleteMatch) {
    cleanupJob(deleteMatch[1]);
    sendJson(res, 200, { ok: true });
    return true;
  }

  sendJson(res, 404, { ok: false, error: "Not Found" });
  return true;
}
