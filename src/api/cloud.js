import http, { unwrap } from "@/utils/http";

/** 云盘列表 */
export async function getList(page = 1, limit = 100) {
  const body = await http.get("/user/cloud", {
    params: { limit, offset: (page - 1) * limit }
  });
  return unwrap(body);
}

/** 云盘概况（总数 + 空间占用） */
export async function getSummary() {
  const body = await http.get("/user/cloud", { params: { limit: 1, offset: 0 } });
  const data = unwrap(body);
  return {
    count: Number(data.count) || 0,
    size: Number(data.size) || 0,
    maxSize: Number(data.maxSize) || 0
  };
}

/** 云盘总数（只取一条，省流量） */
export async function getCount() {
  const summary = await getSummary();
  return summary.count;
}

/** 删除云盘歌曲 */
export async function remove(id) {
  const body = await http.get("/user/cloud/del", { params: { id } });
  return unwrap(body);
}

/** 匹配：sid 为云盘文件 id，asid 为网易云歌曲 id */
export async function match(uid, sid, asid) {
  const body = await http.get("/cloud/match", { params: { uid, sid, asid } });
  return unwrap(body);
}

/** 上传云盘文件，支持中止 */
export function upload(file, { onProgress, signal } = {}) {
  const formData = new FormData();
  formData.append("songFile", file);
  return http({
    method: "post",
    url: "/cloud",
    data: formData,
    timeout: 0,
    signal,
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress
  }).then((body) => unwrap(body));
}
