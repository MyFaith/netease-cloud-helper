import { joinArtists, resizeImage } from "./format";

/** 云盘文件 → 视图模型（同时适用于匹配弹窗和云盘页） */
export function normalizeCloudFile(row = {}) {
  const simple = row.simpleSong || null;
  // 网易云对未关联的云盘文件也会生成虚拟 simpleSong（id 等于自身 songId，且无真实专辑/歌手 ID）
  const hasRealAlbum = Boolean(simple?.al?.id > 0 || simple?.al?.picUrl);
  const hasRealArtist = Array.isArray(simple?.ar) && simple.ar.some((a) => a?.id > 0);
  const matched = Boolean(simple?.id && (hasRealAlbum || hasRealArtist || simple.id !== row.songId));

  return {
    id: row.songId,
    fileName: row.fileName || "",
    size: row.fileSize || 0,
    bitrate: row.bitrate || 0,
    addTime: row.addTime || 0,
    songId: matched ? simple.id : null,
    songName: matched ? simple.name || "" : "",
    artistText: matched ? joinArtists(simple.ar) : "",
    album: matched ? simple?.al?.name || "" : "",
    cover: matched ? resizeImage(simple?.al?.picUrl, 120) : "",
    duration: simple?.dt || 0,
    matched
  };
}

/** 最近播放 → 视图模型 */
export function normalizeRecentPlay(item = {}) {
  const song = item.data || item;
  const album = song.al || song.album || {};
  const artists = song.ar || song.artists || [];
  return {
    id: song.id,
    name: song.name || "未知歌曲",
    artistText: joinArtists(artists),
    album: album.name || "",
    cover: resizeImage(album.picUrl, 160),
    duration: song.dt || song.duration || 0
  };
}
