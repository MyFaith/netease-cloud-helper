/**
 * 生产环境入口：一个进程同时提供页面和接口
 *
 *   bun server.mjs
 *
 * 做四件事：
 *   1. 把 NeteaseCloudMusicApi 挂到 /api/netease 下（不额外占端口）
 *   2. 托管页面资源（源码运行时读取 dist，单文件运行时使用内置资源）
 *   3. 文本资源按需 gzip，带哈希的静态资源长缓存
 *   4. 启动后在控制台展示访问地址，并自动打开浏览器
 *
 * 环境变量：
 *   PORT       监听端口，默认 4000
 *   HOST       监听地址，默认 0.0.0.0
 *   AUTO_OPEN  设为 false 时不自动打开浏览器（也可传 --no-open）
 *   NO_OPEN    设为 1 时不自动打开浏览器
 */

import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { handleMusicdlRequest } from "./scripts/musicdl-bridge.mjs";
import { handleTaskRequest } from "./scripts/task-manager.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const API_PREFIX = "/api/netease";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const COMPRESSIBLE = /^(text\/|application\/(json|javascript|xml)|image\/svg\+xml)/;

function mimeType(filePath) {
  return MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function createAssetEntry(body, urlPath) {
  return {
    body,
    type: mimeType(urlPath),
    cache: urlPath.startsWith("/assets/"),
    gzip: null
  };
}

function walkFiles(dir, list = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, list);
    else if (entry.isFile()) list.push(full);
  }
  return list;
}

/** 源码方式运行：把 dist 目录下的页面文件读入内存 */
export async function loadAssetsFromDisk(distDir = DIST) {
  const map = new Map();
  if (!existsSync(distDir)) return map;
  for (const file of walkFiles(distDir)) {
    const urlPath = "/" + path.relative(distDir, file).split(path.sep).join("/");
    map.set(urlPath, createAssetEntry(readFileSync(file), file));
  }
  return map;
}

/** 单文件方式运行：读取打包进来的页面资源 */
export async function loadEmbeddedAssets(embedded) {
  const map = new Map();
  for (const [urlPath, sourcePath] of Object.entries(embedded || {})) {
    const body = typeof Bun !== "undefined"
      ? Buffer.from(await Bun.file(sourcePath).arrayBuffer())
      : readFileSync(sourcePath);
    map.set(urlPath, createAssetEntry(body, urlPath));
  }
  return map;
}

function sendAsset(req, res, asset, { cache = false } = {}) {
  const headers = {
    "Content-Type": asset.type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": cache ? "public, max-age=31536000, immutable" : "no-cache"
  };

  const acceptsGzip = /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  if (acceptsGzip && COMPRESSIBLE.test(asset.type) && asset.body.length > 1024) {
    if (!asset.gzip) asset.gzip = gzipSync(asset.body, { level: 6 });
    headers["Content-Encoding"] = "gzip";
    headers["Content-Length"] = asset.gzip.length;
    headers["Vary"] = "Accept-Encoding";
    res.writeHead(200, headers);
    return res.end(req.method === "HEAD" ? undefined : asset.gzip);
  }

  headers["Content-Length"] = asset.body.length;
  res.writeHead(200, headers);
  if (req.method === "HEAD") return res.end();
  return res.end(asset.body);
}

function notFound(res) {
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("404");
}

/** 接口服务以中间件形式接入，不单独监听端口 */
async function createNeteaseApi() {
  // 接口包在导入时要求临时目录里存在匿名令牌文件，这里提前准备好
  try {
    const tokenFile = path.join(os.tmpdir(), "anonymous_token");
    if (!existsSync(tokenFile)) writeFileSync(tokenFile, "", "utf8");
  } catch {
    // 临时目录暂时不可写时交给接口包自己处理
  }

  // 单文件运行时没有随包的数据文件，接口包会打印一条可忽略的加载提示，不在控制台展示
  const originalError = console.error;
  console.error = (...args) => {
    if (args.some((item) => typeof item === "string" && item.includes("Failed to load china_ip_ranges.txt"))) return;
    originalError(...args);
  };
  let serveNcmApi;
  let moduleDefs;
  try {
    const serverModule = await import("NeteaseCloudMusicApi/server.js");
    serveNcmApi = serverModule.serveNcmApi || serverModule.default?.serveNcmApi;
    ({ ncmModuleDefs: moduleDefs } = await import("./scripts/ncm-modules.generated.mjs"));
  } finally {
    console.error = originalError;
  }

  const api = await serveNcmApi({
    port: 0,
    host: "127.0.0.1",
    checkVersion: false,
    moduleDefs
  });
  api.server.close();
  return api;
}

function formatHost(host) {
  if (!host || host === "0.0.0.0" || host === "::") return "127.0.0.1";
  if (host.includes(":") && !host.startsWith("[")) return `[${host}]`;
  return host;
}

/** 计算控制台展示的访问地址 */
export function getAccessUrls(host, port) {
  const localUrl = `http://${formatHost(host)}:${port}`;
  const lanUrls = [];
  if (!host || host === "0.0.0.0" || host === "::") {
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const info of entries || []) {
        if (info.family !== "IPv4" && info.family !== 4) continue;
        if (info.internal || info.address.startsWith("169.254.")) continue;
        lanUrls.push(`http://${info.address}:${port}`);
      }
    }
  }
  return { localUrl, lanUrls: [...new Set(lanUrls)] };
}

function shouldOpenBrowser() {
  if (process.argv.includes("--no-open")) return false;
  if (["1", "true", "yes"].includes(String(process.env.NO_OPEN || "").toLowerCase())) return false;
  if (["0", "false", "no"].includes(String(process.env.AUTO_OPEN || "").toLowerCase())) return false;
  if (process.env.CI) return false;
  // 没有图形环境的 Linux（服务器、SSH 等）不尝试打开浏览器
  if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) return false;
  return true;
}

function openBrowser(url) {
  let command;
  let args;
  if (process.platform === "win32") {
    command = "cmd";
    args = ["/c", "start", "", url];
  } else if (process.platform === "darwin") {
    command = "open";
    args = [url];
  } else {
    command = "xdg-open";
    args = [url];
  }
  try {
    const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
    child.on("error", () => {
      console.log("没能自动打开浏览器，请复制上面的地址到浏览器访问。");
    });
    child.unref();
  } catch {
    console.log("没能自动打开浏览器，请复制上面的地址到浏览器访问。");
  }
}

function printAccessInfo(host, port) {
  const { localUrl, lanUrls } = getAccessUrls(host, port);
  console.log("服务已启动，请用浏览器访问：");
  console.log(`  本机访问：${localUrl}`);
  for (const lanUrl of lanUrls) {
    console.log(`  局域网访问：${lanUrl}`);
  }
  console.log(`  接口地址：${API_PREFIX}`);
  if (lanUrls.length) {
    console.log("同一网络下的手机或电脑也可以使用局域网地址访问。");
  }
  console.log("关闭这个窗口或按 Ctrl+C 即可停止服务。");
  return { localUrl, lanUrls };
}

export async function startApp({
  assets = null,
  port = Number(process.env.PORT || 4000),
  host = process.env.HOST || "0.0.0.0",
  open = true
} = {}) {
  const assetMap = assets ? await loadEmbeddedAssets(assets) : await loadAssetsFromDisk(DIST);
  if (!assetMap.has("/index.html")) {
    throw new Error("没有找到页面文件，请先执行构建：bun run build");
  }

  let api;
  try {
    api = await createNeteaseApi();
  } catch (error) {
    throw new Error(`音乐接口没有准备好：${error?.message || error}`);
  }

  const indexAsset = assetMap.get("/index.html");
  const apiHost = formatHost(host);
  const neteaseApiBase = `http://${apiHost}:${port}${API_PREFIX}`;

  const server = createServer(async (req, res) => {
    const url = req.url || "/";

    if (url === "/healthz") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("ok");
    }

    if (await handleTaskRequest(req, res, { neteaseApiBase })) {
      return;
    }

    if (await handleMusicdlRequest(req, res)) {
      return;
    }

    // 接口透传给网易云音乐服务，前端预期的前缀在这里抹掉
    if (url.startsWith(`${API_PREFIX}/`) || url === API_PREFIX) {
      req.url = url.slice(API_PREFIX.length) || "/";
      return api(req, res);
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Method Not Allowed");
    }

    try {
      const cleanPath = url.split("?")[0];
      const decoded = decodeURIComponent(cleanPath);
      const asset = assetMap.get(decoded);
      if (asset) {
        // 带哈希的资源名不会变，可以放心长缓存
        return sendAsset(req, res, asset, { cache: asset.cache });
      }

      // 资源类请求找不到就是真找不到，不要拿首页糊弄
      const ext = path.extname(decoded).toLowerCase();
      if (decoded.startsWith("/assets/") || (ext && MIME[ext])) return notFound(res);

      // 其余路径都交给前端路由
      return sendAsset(req, res, indexAsset);
    } catch (error) {
      console.error("页面资源读取失败：", error);
      return notFound(res);
    }
  });

  await new Promise((resolve, reject) => {
    const onError = (error) => {
      if (error?.code === "EADDRINUSE") {
        reject(new Error(`端口 ${port} 已被占用，请关闭占用该端口的程序，或设置环境变量 PORT 换一个端口后重试。`));
      } else {
        reject(error);
      }
    };
    server.once("error", onError);
    server.listen(port, host, () => {
      server.off("error", onError);
      resolve();
    });
  });

  const { localUrl } = printAccessInfo(host, port);
  if (open && shouldOpenBrowser()) {
    console.log("正在打开浏览器…");
    openBrowser(localUrl);
  } else if (open && (process.stdout.isTTY || process.stdin.isTTY)) {
    console.log("请复制上面的地址到浏览器打开。");
  }

  let closing = false;
  const shutdown = () => {
    if (closing) return;
    closing = true;
    console.log("正在关闭…");
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  return server;
}

async function main() {
  try {
    await startApp();
  } catch (error) {
    console.error(`启动失败：${error?.message || error}`);
    process.exit(1);
  }
}

const isEntryPoint = typeof Bun !== "undefined"
  ? import.meta.main
  : Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  main();
}
