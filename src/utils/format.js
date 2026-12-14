/** 所有展示层格式化都集中在这里，视图里不再散落计算 */

export function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "—";
  if (value < 1024) return `${value} B`;
  const units = ["KB", "MB", "GB"];
  let size = value / 1024;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  return `${size.toFixed(size >= 100 ? 0 : 1)} ${units[index]}`;
}

/** 码率 → 给人看的音质：无损 / 320k */
export function formatBitrate(bps) {
  const value = Number(bps);
  if (!Number.isFinite(value) || value <= 0) return "—";
  if (value >= 900000) return "无损";
  return `${Math.round(value / 1000)}k`;
}

/** 毫秒 → 4:32 */
export function formatDuration(ms) {
  const total = Math.round(Number(ms) / 1000);
  if (!Number.isFinite(total) || total <= 0) return "—";
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/** 秒数 → 4:32（播放器用） */
export function formatSeconds(seconds) {
  const value = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(value / 60);
  return `${minutes}:${String(value % 60).padStart(2, "0")}`;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

export function formatDate(timestamp) {
  const time = Number(timestamp);
  if (!Number.isFinite(time) || time <= 0) return "—";
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDateTime(timestamp) {
  const time = Number(timestamp);
  if (!Number.isFinite(time) || time <= 0) return "—";
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatDate(time)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** 刚刚 / 12 分钟前 / 昨天 08:20 / 2024-05-06 */
export function formatRelative(timestamp) {
  const time = Number(timestamp);
  if (!Number.isFinite(time) || time <= 0) return "—";
  const diff = Date.now() - time;
  if (diff < 60 * 1000) return "刚刚";
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)} 小时前`;
  const date = new Date(time);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `昨天 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  return formatDate(time);
}

/** 12345 → 1.2 万 */
export function formatCount(count) {
  const value = Number(count);
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value < 10000) return String(value);
  return `${(value / 10000).toFixed(value >= 100000 ? 0 : 1)} 万`;
}

/** 歌手数组 → 王菲 / 陈奕迅 */
export function joinArtists(artists, fallback = "未知歌手") {
  if (!Array.isArray(artists) || artists.length === 0) return fallback;
  const names = artists.map((item) => item?.name).filter(Boolean);
  return names.length ? names.join(" / ") : fallback;
}

/** 网易云图片支持按尺寸裁剪，列表里用小图省流量 */
export function resizeImage(url, size = 120) {
  if (!url) return "";
  if (!url.includes("music.126.net") && !url.includes("126.net")) return url;
  return `${url}?param=${size}y${size}`;
}

/** 把接口里五花八门的歌曲结构统一成视图模型 */
export function normalizeSong(raw) {
  if (!raw) return null;
  const artists = raw.ar || raw.artists || [];
  const album = raw.al || raw.album || {};
  return {
    id: raw.id,
    name: raw.name || "未知歌曲",
    artists,
    artistText: joinArtists(artists),
    album: album.name || "未知专辑",
    cover: resizeImage(album.picUrl || raw.picUrl, 120),
    duration: raw.dt || raw.duration || 0,
    publishTime: raw.publishTime || album.publishTime || 0,
    fee: raw.fee,
    available: !(raw.privileges?.st < 0),
    inCloud: Boolean(raw.privileges?.cs || raw.pc),
    officialAvailable: null
  };
}
