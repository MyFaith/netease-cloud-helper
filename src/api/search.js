import http, { unwrap } from "@/utils/http";
import { normalizeSong } from "@/utils/format";

/** 歌曲搜索，返回 { songs, total } */
export async function searchSongs(keywords, page = 1, limit = 20) {
  const body = await http.get("/search", {
    params: {
      keywords,
      type: 1,
      limit,
      offset: (page - 1) * limit
    }
  });
  const data = unwrap(body);
  const result = data.result || {};
  const rawSongs = result.songs || result.song || [];
  return {
    songs: rawSongs.map(normalizeSong).filter(Boolean),
    total: typeof result.songCount === "number" ? result.songCount : rawSongs.length
  };
}
