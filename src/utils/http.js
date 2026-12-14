import axios from "axios";
import { useUserStore } from "@/stores/user";

/** 统一的可展示错误：message 已经是给人看的话术 */
export class ApiError extends Error {
  constructor(message, { code, status, cause } = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

const CODE_MESSAGES = {
  301: "登录状态已失效，请重新登录",
  400: "这次请求没有成功，稍后再试",
  401: "登录状态已失效，请重新登录",
  403: "暂时没有权限查看这些内容",
  404: "没有找到相关内容",
  405: "手机号格式好像不太对",
  406: "操作得太频繁了，歇一会儿再试",
  429: "操作得太频繁了，歇一会儿再试",
  500: "服务暂时不可用，稍后再试",
  502: "账号或密码不正确",
  503: "服务正在维护，稍后再试",
  509: "尝试次数有点多，请稍后再试",
  506: "这一步需要额外验证，可以换个方式登录",
  "-1": "服务打了个盹，请稍后再试",
  "-447": "登录状态已失效，请重新登录",
  "-460": "当前网络环境有点异常，稍后再试或换一种登录方式",
  "-462": "操作得太频繁了，歇一会儿再试"
};

export function describeCode(code, fallback) {
  if (code === undefined || code === null) return fallback || "操作没有成功，请稍后再试";
  const hit = CODE_MESSAGES[code];
  if (hit) return hit;
  if (fallback && !/error|fail|http/i.test(fallback)) return fallback;
  return "操作没有成功，请稍后再试";
}

/** 网易云接口在 HTTP 200 里返回业务 code，这里统一转成异常 */
export function unwrap(body, { allow = [] } = {}) {
  if (body && typeof body.code === "number" && body.code !== 200 && !allow.includes(body.code)) {
    throw new ApiError(describeCode(body.code, body.message || body.msg), { code: body.code });
  }
  return body;
}

const http = axios.create({
  baseURL: "/api/netease",
  timeout: 25000
});

http.interceptors.request.use((config) => {
  const userStore = useUserStore();
  config.params = { ...(config.params || {}) };
  if (userStore.cookie && !config.noCookie) config.params.cookie = userStore.cookie;
  return config;
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel?.(error) || error.code === "ERR_CANCELED") {
      return Promise.reject(new ApiError("已取消", { cause: error }));
    }
    const status = error.response?.status;
    let message = "网络好像不太顺畅，检查一下连接再试";

    if (error.code === "ECONNABORTED") {
      message = "等待时间有点长，请重试一次";
    } else if (status === 401 || status === 403) {
      message = "登录状态已失效，请重新登录";
    } else if (status === 429) {
      message = "操作得太频繁了，歇一会儿再试";
    } else if (status >= 500) {
      message = "服务暂时不可用，稍后再试";
    } else if (status === 404) {
      message = "没有找到相关内容";
    } else if (error.response?.data?.message) {
      message = error.response.data.message;
    }

    return Promise.reject(new ApiError(message, { status, cause: error }));
  }
);

export default http;
