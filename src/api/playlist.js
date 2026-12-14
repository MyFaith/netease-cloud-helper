import http, { unwrap } from "@/utils/http";
import { normalizeSong } from "@/utils/format";

/** 我的歌单 */
export async function getList(uid, limit = 1000) {
  const body = await http.get("/user/playlist", {
    params: { uid, limit, offset: 0 }
  });
  const data = unwrap(body);
  const list = Array.isArray(data.playlist) ? data.playlist : [];
  return list.map((item) => ({
    id: item.id,
    name: item.name || "未命名歌单",
    cover: item.coverImgUrl || "",
    trackCount: item.trackCount || 0,
    creator: item.creator?.nickname || "",
    updateTime: item.updateTime || item.createTime || 0,
    subscribed: Boolean(item.subscribed)
  }));
}

/** 歌单全部歌曲：网易云 /song/detail 单次最多查 1000 首，按 1000 一批拉完 */
export async function getSongs(id, { noCache = false } = {}) {
  const BATCH = 1000;
  const result = [];
  let offset = 0;

  while (true) {
    const params = { id, limit: BATCH, offset };
    if (noCache) params.timestamp = Date.now();
    // eslint-disable-next-line no-await-in-loop
    const body = await http.get("/playlist/track/all", { params });
    const data = unwrap(body);
    const songs = Array.isArray(data.songs) ? data.songs : [];
    const privileges = Array.isArray(data.privileges) ? data.privileges : [];
    const byId = new Map(privileges.map((item) => [item.id, item]));

    for (const song of songs) {
      result.push(normalizeSong({ ...song, privileges: byId.get(song.id) }));
    }

    if (songs.length < BATCH) break;
    offset += BATCH;
  }

  return result;
}
