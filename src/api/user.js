import http, { unwrap } from "@/utils/http";

/** 扫码登录：取二维码 key */
export async function getQrKey() {
  const body = await http.get("/login/qr/key");
  const data = unwrap(body);
  return data.data?.unikey;
}

/** 扫码登录：生成二维码图片 */
export async function createQrCode(key) {
  const body = await http.get("/login/qr/create", { params: { key, qrimg: true } });
  const data = unwrap(body);
  return data.data?.qrimg;
}

/** 扫码登录：查询扫码状态（800 过期 / 801 待扫 / 802 已扫 / 803 成功） */
export async function checkQrStatus(key) {
  return http.get("/login/qr/check", { params: { key } });
}

/** 当前登录账号 */
export async function getAccount() {
  const body = await http.get("/user/account");
  return unwrap(body);
}

/** 用户详情 */
export async function getUserDetail(uid) {
  const body = await http.get("/user/detail", { params: { uid } });
  return unwrap(body);
}

/** 用户等级与升级进度 */
export async function getUserLevel() {
  const body = await http.get("/user/level");
  return unwrap(body).data || null;
}

/** 听歌排行：type=1 最近一周，type=0 所有时间 */
export async function getUserRecord(uid, type = 1) {
  const body = await http.get("/user/record", { params: { uid, type } });
  return unwrap(body);
}

/** 最近播放 */
export async function getRecentPlays(limit = 12) {
  const body = await http.get("/record/recent/song", { params: { limit } });
  return unwrap(body);
}

/** 手机号登录 */
export async function loginByPhone(phone, password) {
  const body = await http.get("/login/cellphone", { params: { phone, password } });
  return unwrap(body);
}

/** 邮箱登录 */
export async function loginByEmail(email, password) {
  const body = await http.get("/login", { params: { email, password } });
  return unwrap(body);
}

/** 用已有登录信息换账号资料 */
export async function loginByCookie(cookie) {
  const body = await http.get("/user/account", { params: { cookie, timestamp: Date.now() } });
  return unwrap(body);
}
