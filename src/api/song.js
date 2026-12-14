import http, { unwrap } from "@/utils/http";

function normalizePlayUrl(url) {
  if (!url) return "";
  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return url.replace(/^http:\/\//i, "https://");
  }
  return url;
}

function extractUrl(body) {
  const item = Array.isArray(body?.data) ? body.data[0] : null;
  return normalizePlayUrl(item?.url || "");
}

/**
 * 取歌曲播放地址（试听用）：
 * 优先走经典 /song/url（较少触发 -460 风控，且兼容云盘与 VIP）；
 * 拿不到或遇到风控时自动降级到 /song/url/v1 与无 Cookie 查询。
 */
export async function getSongUrl(id) {
  const attempts = [
    () => http.get("/song/url", { params: { id, br: 320000 }, timeout: 15000 }),
    () => http.get("/song/url/v1", { params: { id, level: "standard" }, timeout: 15000 }),
    () => http.get("/song/url", { params: { id, br: 320000 }, noCookie: true, timeout: 15000 })
  ];

  let lastError = null;
  for (const request of attempts) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const body = unwrap(await request());
      const url = extractUrl(body);
      if (url) return url;
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) throw lastError;
  return "";
}

/**
 * 不带用户 Cookie 查询官方曲库版权状态，
 * 用于判断「当前正在用云盘播放的歌」在网易云官方是否已有版权。
 */
export async function getOfficialPrivileges(ids = []) {
  const unique = [...new Set(ids.filter(Boolean))];
  const result = new Map();
  const BATCH = 1000;

  for (let i = 0; i < unique.length; i += BATCH) {
    const chunk = unique.slice(i, i + BATCH);
    // eslint-disable-next-line no-await-in-loop
    const body = await http.get("/song/detail", {
      params: { ids: chunk.join(",") },
      noCookie: true
    });
    const data = unwrap(body);
    const privileges = Array.isArray(data.privileges) ? data.privileges : [];
    for (const priv of privileges) {
      if (priv?.id) result.set(priv.id, !(priv.st < 0));
    }
  }

  return result;
}
