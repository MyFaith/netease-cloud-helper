import axios from "axios";
import * as cloudApi from "@/api/cloud";
import { ApiError } from "@/utils/http";

const MIME_BY_EXT = {
  flac: "audio/flac",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  ogg: "audio/ogg",
  ape: "audio/ape"
};

function decodeHeader(value, fallback = "") {
  if (!value) return fallback;
  try {
    return decodeURIComponent(String(value));
  } catch {
    return String(value);
  }
}

async function extractErrorMessage(error) {
  if (axios.isCancel?.(error) || error.code === "ERR_CANCELED" || error.message === "已取消") {
    return "已取消";
  }
  const data = error.response?.data;
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed?.error) return parsed.error;
    } catch {
      // ignore non-JSON blob
    }
  } else if (data?.error) {
    return data.error;
  }
  return error.message || "自动下载失败";
}

function waitForJobReady(jobId, { signal, onStage }) {
  return new Promise((resolve, reject) => {
    const es = new EventSource(`/api/musicdl/jobs/${encodeURIComponent(jobId)}/events`);
    let settled = false;

    const cleanup = () => {
      if (settled) return;
      settled = true;
      es.close();
      signal?.removeEventListener("abort", onAbort);
    };

    const onAbort = () => {
      cleanup();
      axios.delete(`/api/musicdl/jobs/${encodeURIComponent(jobId)}`).catch(() => {});
      reject(new ApiError("已取消"));
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });

    es.addEventListener("progress", (event) => {
      try {
        const data = JSON.parse(event.data);
        const stage = data.stage || "searching";
        const rawPct = Number(data.progress) || 0;
        const overallPct =
          stage === "searching"
            ? Math.round(rawPct * 0.15)
            : 15 + Math.round(rawPct * 0.4);
        onStage?.(stage, data.text || "正在处理…", overallPct);
      } catch {
        // ignore malformed event
      }
    });

    es.addEventListener("ready", (event) => {
      cleanup();
      try {
        resolve(JSON.parse(event.data));
      } catch {
        resolve({});
      }
    });

    es.addEventListener("failed", (event) => {
      cleanup();
      let msg = "自动下载失败";
      try {
        const data = JSON.parse(event.data);
        if (data?.error) msg = data.error;
      } catch {
        // ignore
      }
      reject(new ApiError(msg));
    });

    es.onerror = () => {
      if (settled) return;
      cleanup();
      reject(new ApiError("下载进度连接中断，请重试"));
    };
  });
}

/** 通过本地 musicdl 服务创建后台任务、实时接收进度并拉取音频文件 */
export async function downloadBestAudio({ title, artist = "", duration = 0, signal, onStage }) {
  let jobId = "";
  try {
    onStage?.("searching", "正在提交下载任务…", 2);
    const { data: created } = await axios.post(
      "/api/musicdl/jobs",
      { title, artist, duration },
      { signal }
    );
    jobId = created.jobId;

    await waitForJobReady(jobId, { signal, onStage });

    onStage?.("downloading", "正在接收音频文件…", 55);
    const response = await axios.get(`/api/musicdl/jobs/${encodeURIComponent(jobId)}/file`, {
      responseType: "blob",
      timeout: 0,
      signal
    });

    const headers = response.headers || {};
    const ext = String(headers["x-musicdl-ext"] || "flac").toLowerCase();
    const fileName = decodeHeader(headers["x-musicdl-filename"], `${title}.${ext}`);
    const source = decodeHeader(headers["x-musicdl-source"], "musicdl");
    const songName = decodeHeader(headers["x-musicdl-song"], title);
    const singers = decodeHeader(headers["x-musicdl-artist"], artist);

    const file = new File([response.data], fileName, {
      type: MIME_BY_EXT[ext] || "application/octet-stream"
    });

    return { file, fileName, ext, source, songName, singers, size: file.size };
  } catch (error) {
    if (jobId && (axios.isCancel?.(error) || error.code === "ERR_CANCELED")) {
      axios.delete(`/api/musicdl/jobs/${encodeURIComponent(jobId)}`).catch(() => {});
    }
    throw new ApiError(await extractErrorMessage(error), { cause: error });
  }
}

async function resolveUploadedSid(uploadBody, fileName) {
  const directId = uploadBody?.privateCloud?.songId || uploadBody?.songId;
  if (directId && String(directId) !== "0") return directId;
  const listRes = await cloudApi.getList(1, 20);
  const hit = (listRes?.data || []).find((item) => item.fileName === fileName);
  return hit?.songId || null;
}

/** 自动下载音频 → 上传到网易云云盘 → 关联到目标歌曲 */
export async function autoDownloadAndMatch({ song, userId, signal, onStage }) {
  const downloaded = await downloadBestAudio({
    title: song.name,
    artist: song.artistText || "",
    duration: song.duration || 0,
    signal,
    onStage
  });

  onStage?.("uploading", `已获取 ${downloaded.ext.toUpperCase()}，正在上传到云盘…`, 56, downloaded);

  const uploadBody = await cloudApi.upload(downloaded.file, {
    signal,
    onProgress: (event) => {
      if (event.total) {
        const ratio = event.loaded / event.total;
        const pct = Math.min(91, 56 + Math.round(ratio * 35));
        onStage?.("uploading", `正在上传 ${downloaded.ext.toUpperCase()} 到云盘 (${Math.round(ratio * 100)}%)`, pct, downloaded);
      }
    }
  });

  onStage?.("matching", "正在关联到歌单歌曲…", 95, downloaded);

  const sid = await resolveUploadedSid(uploadBody, downloaded.fileName);
  if (!sid) {
    throw new Error("文件已上传，但没拿到云盘编号，请在「从云盘选择」里刷新后手动关联");
  }

  await cloudApi.match(userId, sid, song.id);
  onStage?.("done", `已完成 (${downloaded.ext.toUpperCase()})`, 100, downloaded);
  return downloaded;
}
