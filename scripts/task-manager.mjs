import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openAsBlob,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPTS_DIR, "..");
const DOWNLOAD_SCRIPT = path.join(SCRIPTS_DIR, "download_music.py");
const PYTHON_BIN = process.env.PYTHON_BIN || "python3";
const DATA_DIR = process.env.TASK_DATA_DIR || path.join(ROOT, ".data");
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");
const MAX_STORED_TASKS = 200;
const SEARCH_STALL_TIMEOUT_MS = Number(process.env.TASK_SEARCH_TIMEOUT_MS || 45_000);
const DOWNLOAD_TOTAL_TIMEOUT_MS = Number(process.env.TASK_DOWNLOAD_TIMEOUT_MS || 120_000);
const UPLOAD_TIMEOUT_MS = Number(process.env.TASK_UPLOAD_TIMEOUT_MS || 120_000);

const listeners = new Set();
const runtimeControllers = new Map();
const runtimeCookies = new Map();
let draining = false;
let saveTimer = null;

function loadTasksFromDisk() {
  try {
    if (!existsSync(TASKS_FILE)) return [];
    const raw = readFileSync(TASKS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((t) => {
      if (t.status === "running" || t.status === "queued") {
        return {
          ...t,
          status: "failed",
          stage: "failed",
          error: "服务已重启，任务中断，可点击重试",
          stageText: "服务已重启，任务中断，可点击重试"
        };
      }
      return t;
    });
  } catch {
    return [];
  }
}

const tasks = loadTasksFromDisk();

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      mkdirSync(DATA_DIR, { recursive: true });
      const serializable = tasks.slice(0, MAX_STORED_TASKS).map((t) => ({
        id: t.id,
        type: t.type,
        songId: t.songId,
        userId: t.userId,
        title: t.title,
        artist: t.artist,
        cover: t.cover,
        duration: t.duration,
        song: t.song,
        fileName: t.fileName,
        status: t.status,
        stage: t.stage,
        stageText: t.stageText,
        progress: t.progress,
        ext: t.ext,
        source: t.source,
        error: t.error,
        createdAt: t.createdAt
      }));
      writeFileSync(TASKS_FILE, JSON.stringify(serializable, null, 2));
    } catch {
      // ignore disk persistence errors
    }
  }, 200);
}

function publicTask(t) {
  return {
    id: t.id,
    type: t.type,
    songId: t.songId,
    title: t.title,
    artist: t.artist,
    cover: t.cover,
    duration: t.duration,
    fileName: t.fileName || "",
    status: t.status,
    stage: t.stage,
    stageText: t.stageText,
    progress: t.progress,
    ext: t.ext,
    source: t.source,
    error: t.error,
    createdAt: t.createdAt
  };
}

function broadcast(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of listeners) {
    if (!res.writableEnded) res.write(frame);
  }
}

function notifyTaskUpdated(task) {
  scheduleSave();
  broadcast("task", publicTask(task));
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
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

function decodeHeader(value, fallback = "") {
  if (!value) return fallback;
  try {
    return decodeURIComponent(String(value));
  } catch {
    return String(value);
  }
}

function extFromName(name = "") {
  const m = String(name).match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toLowerCase() : "";
}

function runPythonDownload({ title, artist, duration, outdir }, signal, onProgress) {
  return new Promise((resolve, reject) => {
    const args = [
      "-u",
      DOWNLOAD_SCRIPT,
      "--title",
      String(title || ""),
      "--artist",
      String(artist || ""),
      "--duration",
      String(Number(duration) || 0),
      "--outdir",
      outdir
    ];

    const child = spawn(PYTHON_BIN, args, { stdio: ["ignore", "pipe", "pipe"] });
    let timedOutReason = "";
    let totalTimer = null;
    let searchStallTimer = null;

    const killChild = () => {
      if (!child.killed) child.kill("SIGTERM");
    };

    const clearTimers = () => {
      if (totalTimer) clearTimeout(totalTimer);
      if (searchStallTimer) clearTimeout(searchStallTimer);
    };

    const resetSearchStallTimer = () => {
      if (searchStallTimer) clearTimeout(searchStallTimer);
      searchStallTimer = setTimeout(() => {
        timedOutReason = "搜索音源超时，已跳过";
        killChild();
      }, SEARCH_STALL_TIMEOUT_MS);
    };

    totalTimer = setTimeout(() => {
      timedOutReason = "下载总耗时超时，已跳过";
      killChild();
    }, DOWNLOAD_TOTAL_TIMEOUT_MS);

    resetSearchStallTimer();

    const onAbort = () => killChild();
    if (signal?.aborted) {
      clearTimers();
      killChild();
      reject(new Error("已取消"));
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });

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
          if (evt.stage === "downloading" && searchStallTimer) {
            clearTimeout(searchStallTimer);
            searchStallTimer = null;
          } else if (evt.stage === "searching") {
            resetSearchStallTimer();
          }
          onProgress?.(evt);
        } catch {
          // ignore
        }
      }
    });

    child.on("error", (err) => {
      clearTimers();
      signal?.removeEventListener("abort", onAbort);
      reject(new Error(`无法启动 Python 下载器：${err.message}`));
    });

    child.on("close", (code, signalName) => {
      clearTimers();
      signal?.removeEventListener("abort", onAbort);
      if (timedOutReason) {
        reject(new Error(timedOutReason));
        return;
      }
      if (signalName || signal?.aborted) {
        reject(new Error("已取消"));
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
          resolve(parsed);
        } else {
          reject(new Error(parsed?.error || stderr.trim() || `下载器异常退出 (${code})`));
        }
      } catch {
        reject(new Error(stderr.trim() || "下载器返回格式异常"));
      }
    });
  });
}

async function callNeteaseJson(url, options = {}) {
  const resp = await fetch(url, options);
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || (typeof data?.code === "number" && data.code !== 200)) {
    const codeText = typeof data?.code === "number" ? `code ${data.code}` : `HTTP ${resp.status}`;
    const detail = data?.message || data?.msg || "";
    console.error(`[task-manager] NetEase API error (${codeText}):`, url.split("?")[0], data);
    throw new Error(detail || `网易云接口返回异常 (${codeText})`);
  }
  return data;
}

async function uploadToNetease(neteaseApiBase, filePath, fileName, cookie, signal) {
  const blob = typeof Bun !== "undefined" ? Bun.file(filePath) : await openAsBlob(filePath);
  const form = new FormData();
  form.append("songFile", blob, fileName);
  const url = `${neteaseApiBase}/cloud?cookie=${encodeURIComponent(cookie)}`;
  const combinedSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(UPLOAD_TIMEOUT_MS)]) : AbortSignal.timeout(UPLOAD_TIMEOUT_MS);
  return callNeteaseJson(url, { method: "POST", body: form, signal: combinedSignal });
}

async function resolveUploadedSid(neteaseApiBase, uploadBody, fileName, cookie, signal) {
  const directId = uploadBody?.privateCloud?.songId || uploadBody?.songId;
  if (directId && String(directId) !== "0") return directId;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) {
      await new Promise((r) => setTimeout(r, 1000));
    }
    const listRes = await callNeteaseJson(
      `${neteaseApiBase}/user/cloud?limit=30&offset=0&cookie=${encodeURIComponent(cookie)}`,
      { signal }
    );
    const hit = (listRes?.data || []).find((item) => item.fileName === fileName);
    if (hit?.songId) return hit.songId;
  }
  return null;
}

async function matchInNetease(neteaseApiBase, uid, sid, asid, cookie, signal) {
  if (String(sid) === String(asid)) {
    return { code: 200, alreadyMatched: true };
  }
  const params = new URLSearchParams({
    uid: String(uid),
    sid: String(sid),
    asid: String(asid),
    cookie
  });
  try {
    return await callNeteaseJson(`${neteaseApiBase}/cloud/match?${params.toString()}`, { signal });
  } catch (err) {
    // 刚上传的文件有时需要短暂延迟才能匹配，等待 1.5s 重试一次
    await new Promise((r) => setTimeout(r, 1500));
    return callNeteaseJson(`${neteaseApiBase}/cloud/match?${params.toString()}`, { signal });
  }
}

async function executeTask(task, neteaseApiBase, signal) {
  const cookie = runtimeCookies.get(task.id);
  if (!cookie) {
    throw new Error("缺少登录凭证，请重新登录后重试");
  }

  let tmpDir = "";
  try {
    let filePath = task.localFilePath || "";
    let fileName = task.fileName || "";

    if (task.type === "auto-match") {
      tmpDir = mkdtempSync(path.join(os.tmpdir(), "musicdl-task-"));
      task.stage = "searching";
      task.stageText = "正在初始化音源搜索…";
      task.progress = 2;
      notifyTaskUpdated(task);

      const downloaded = await runPythonDownload(
        {
          title: task.title,
          artist: task.artist,
          duration: task.duration,
          outdir: tmpDir
        },
        signal,
        (evt) => {
          const stage = evt.stage || "searching";
          const rawPct = Number(evt.progress) || 0;
          task.stage = stage;
          task.stageText = evt.text || "正在处理…";
          task.progress = stage === "searching" ? Math.round(rawPct * 0.15) : 15 + Math.round(rawPct * 0.4);
          notifyTaskUpdated(task);
        }
      );

      filePath = downloaded.filePath;
      fileName = downloaded.fileName || path.basename(filePath);
      task.ext = downloaded.ext || task.ext;
      task.source = downloaded.source || task.source;
      task.fileName = fileName;
    }

    if (!filePath || !existsSync(filePath)) {
      throw new Error("找不到待上传的音频文件");
    }

    task.stage = "uploading";
    task.progress = task.type === "auto-match" ? 60 : 15;
    task.stageText = `正在上传 ${(task.ext || "音频").toUpperCase()} 到网易云云盘…`;
    notifyTaskUpdated(task);

    const uploadBody = await uploadToNetease(neteaseApiBase, filePath, fileName, cookie, signal);

    if (task.type === "auto-match" || task.type === "upload-match") {
      task.stage = "matching";
      task.progress = 92;
      task.stageText = "正在关联到歌单歌曲…";
      notifyTaskUpdated(task);

      const sid = await resolveUploadedSid(neteaseApiBase, uploadBody, fileName, cookie, signal);
      if (!sid) {
        throw new Error("文件已上传，但没拿到云盘编号，请在「从云盘选择」里刷新后手动关联");
      }
      await matchInNetease(neteaseApiBase, task.userId, sid, task.songId, cookie, signal);
      task.stageText =
        task.type === "auto-match"
          ? `已下载 ${(task.ext || "audio").toUpperCase()} 并关联成功`
          : "已上传到云盘并关联成功";
    } else {
      task.stageText = "已上传到云盘";
    }

    task.status = "done";
    task.stage = "done";
    task.progress = 100;
    notifyTaskUpdated(task);
  } finally {
    if (tmpDir) {
      rmSync(tmpDir, { recursive: true, force: true });
    }
    if (task.localTmpDir && task.status === "done") {
      rmSync(task.localTmpDir, { recursive: true, force: true });
      task.localTmpDir = "";
      task.localFilePath = "";
    }
  }
}

async function drainQueue(neteaseApiBase) {
  if (draining) return;
  draining = true;
  try {
    while (true) {
      const queued = [...tasks].reverse().find((t) => t.status === "queued");
      if (!queued) break;

      queued.status = "running";
      queued.stage = queued.type === "auto-match" ? "searching" : "uploading";
      queued.stageText = "准备开始…";
      queued.progress = 2;
      queued.error = "";
      notifyTaskUpdated(queued);

      const controller = new AbortController();
      runtimeControllers.set(queued.id, controller);

      try {
        await executeTask(queued, neteaseApiBase, controller.signal);
      } catch (error) {
        if (error.name === "AbortError" || error.message === "已取消" || controller.signal.aborted) {
          queued.status = "canceled";
          queued.stage = "canceled";
          queued.stageText = "已取消";
        } else {
          queued.status = "failed";
          queued.stage = "failed";
          queued.error = error.message || "任务失败";
          queued.stageText = queued.error;
        }
        notifyTaskUpdated(queued);
      } finally {
        runtimeControllers.delete(queued.id);
      }
    }
  } finally {
    draining = false;
  }
}

function enqueueAutoMatchSongs(songs, { userId, cookie }, neteaseApiBase) {
  const added = [];
  for (let i = songs.length - 1; i >= 0; i -= 1) {
    const song = songs[i];
    if (!song?.id) continue;
    const existing = tasks.find(
      (t) => t.type === "auto-match" && t.songId === song.id && (t.status === "queued" || t.status === "running")
    );
    if (existing) continue;

    const task = {
      id: randomUUID(),
      type: "auto-match",
      songId: song.id,
      userId,
      title: song.name || "未知歌曲",
      artist: song.artistText || "",
      cover: song.cover || "",
      duration: Number(song.duration) || 0,
      song: { id: song.id, name: song.name, artistText: song.artistText, cover: song.cover, duration: song.duration },
      fileName: "",
      status: "queued",
      stage: "queued",
      stageText: "排队等待中…",
      progress: 0,
      ext: "",
      source: "",
      error: "",
      createdAt: Date.now()
    };
    tasks.unshift(task);
    runtimeCookies.set(task.id, cookie);
    added.push(task);
    broadcast("task", publicTask(task));
  }
  if (tasks.length > MAX_STORED_TASKS) tasks.length = MAX_STORED_TASKS;
  if (added.length > 0) {
    scheduleSave();
    drainQueue(neteaseApiBase);
  }
  return added;
}

function cancelTaskById(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return false;
  if (task.status === "queued") {
    task.status = "canceled";
    task.stage = "canceled";
    task.stageText = "已取消";
    notifyTaskUpdated(task);
    return true;
  }
  if (task.status === "running") {
    runtimeControllers.get(id)?.abort();
    return true;
  }
  return false;
}

/**
 * 处理 /api/tasks/* 请求；返回 true 表示已处理
 */
export async function handleTaskRequest(req, res, { neteaseApiBase }) {
  const urlPath = (req.url || "/").split("?")[0];
  if (!urlPath.startsWith("/api/tasks")) return false;

  const subPath = urlPath.slice("/api/tasks".length) || "/";

  if (req.method === "GET" && (subPath === "/" || subPath === "")) {
    sendJson(res, 200, { ok: true, items: tasks.map(publicTask) });
    return true;
  }

  if (req.method === "GET" && subPath === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no"
    });
    listeners.add(res);
    req.on("close", () => listeners.delete(res));
    res.write(`event: snapshot\ndata: ${JSON.stringify(tasks.map(publicTask))}\n\n`);
    return true;
  }

  if (req.method === "POST" && subPath === "/auto-match") {
    try {
      const body = await readJsonBody(req);
      const songs = Array.isArray(body.songs) ? body.songs : body.song ? [body.song] : [];
      const userId = body.userId;
      const cookie = String(body.cookie || "");
      if (!songs.length || !userId || !cookie) {
        sendJson(res, 400, { ok: false, error: "缺少歌曲或登录信息" });
        return true;
      }
      const added = enqueueAutoMatchSongs(songs, { userId, cookie }, neteaseApiBase);
      sendJson(res, 201, { ok: true, added: added.length, items: added.map(publicTask) });
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error.message || "创建任务失败" });
    }
    return true;
  }

  if (req.method === "POST" && subPath === "/upload") {
    const fileName = decodeHeader(req.headers["x-task-filename"], "audio.flac");
    const userId = String(req.headers["x-task-userid"] || "");
    const cookie = decodeHeader(req.headers["x-task-cookie"], "");
    const rawSong = decodeHeader(req.headers["x-task-song"], "");
    let song = null;
    if (rawSong) {
      try {
        song = JSON.parse(rawSong);
      } catch {
        song = null;
      }
    }

    if (!userId || !cookie) {
      sendJson(res, 400, { ok: false, error: "缺少登录信息" });
      return true;
    }

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "cloud-upload-"));
    const safeName = path.basename(fileName) || "audio.bin";
    const filePath = path.join(tmpDir, safeName);

    try {
      await new Promise((resolve, reject) => {
        const ws = createWriteStream(filePath);
        req.pipe(ws);
        ws.on("finish", resolve);
        ws.on("error", reject);
        req.on("error", reject);
      });

      const ext = extFromName(safeName);
      const task = {
        id: randomUUID(),
        type: song?.id ? "upload-match" : "upload",
        songId: song?.id || null,
        userId,
        title: song?.id ? `${song.name}（本地上传关联）` : safeName,
        artist: song?.id ? song.artistText || safeName : "本地上传到云盘",
        cover: song?.cover || "",
        duration: Number(song?.duration) || 0,
        song,
        fileName: safeName,
        localFilePath: filePath,
        localTmpDir: tmpDir,
        status: "queued",
        stage: "queued",
        stageText: "排队等待上传…",
        progress: 0,
        ext,
        source: "local",
        error: "",
        createdAt: Date.now()
      };
      tasks.unshift(task);
      runtimeCookies.set(task.id, cookie);
      if (tasks.length > MAX_STORED_TASKS) tasks.length = MAX_STORED_TASKS;
      notifyTaskUpdated(task);
      drainQueue(neteaseApiBase);
      sendJson(res, 201, { ok: true, task: publicTask(task) });
    } catch (error) {
      rmSync(tmpDir, { recursive: true, force: true });
      sendJson(res, 500, { ok: false, error: error.message || "接收上传文件失败" });
    }
    return true;
  }

  if (req.method === "POST" && subPath === "/cancel-all") {
    for (const task of tasks) {
      if (task.status === "queued" || task.status === "running") {
        cancelTaskById(task.id);
      }
    }
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (req.method === "POST" && subPath === "/clear-finished") {
    for (let i = tasks.length - 1; i >= 0; i -= 1) {
      const t = tasks[i];
      if (t.status === "done" || t.status === "failed" || t.status === "canceled") {
        if (t.localTmpDir) rmSync(t.localTmpDir, { recursive: true, force: true });
        runtimeCookies.delete(t.id);
        tasks.splice(i, 1);
      }
    }
    scheduleSave();
    broadcast("snapshot", tasks.map(publicTask));
    sendJson(res, 200, { ok: true });
    return true;
  }

  const cancelMatch = subPath.match(/^\/([^/]+)\/cancel$/);
  if (req.method === "POST" && cancelMatch) {
    cancelTaskById(cancelMatch[1]);
    sendJson(res, 200, { ok: true });
    return true;
  }

  const retryMatch = subPath.match(/^\/([^/]+)\/retry$/);
  if (req.method === "POST" && retryMatch) {
    const task = tasks.find((t) => t.id === retryMatch[1]);
    if (!task) {
      sendJson(res, 404, { ok: false, error: "任务不存在" });
      return true;
    }
    const body = await readJsonBody(req).catch(() => ({}));
    if (body.cookie) runtimeCookies.set(task.id, String(body.cookie));
    if (body.userId) task.userId = body.userId;

    if (task.status === "failed" || task.status === "canceled") {
      task.status = "queued";
      task.stage = "queued";
      task.stageText = "排队等待中…";
      task.progress = 0;
      task.error = "";
      notifyTaskUpdated(task);
      drainQueue(neteaseApiBase);
    }
    sendJson(res, 200, { ok: true, task: publicTask(task) });
    return true;
  }

  const deleteMatch = subPath.match(/^\/([^/]+)$/);
  if (req.method === "DELETE" && deleteMatch) {
    const idx = tasks.findIndex((t) => t.id === deleteMatch[1]);
    if (idx >= 0) {
      const t = tasks[idx];
      if (t.status === "running") runtimeControllers.get(t.id)?.abort();
      if (t.localTmpDir) rmSync(t.localTmpDir, { recursive: true, force: true });
      runtimeCookies.delete(t.id);
      tasks.splice(idx, 1);
      scheduleSave();
      broadcast("snapshot", tasks.map(publicTask));
    }
    sendJson(res, 200, { ok: true });
    return true;
  }

  sendJson(res, 404, { ok: false, error: "Not Found" });
  return true;
}
