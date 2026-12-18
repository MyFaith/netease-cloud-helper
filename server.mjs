/**
 * 生产环境入口：一个进程同时提供页面和接口
 *
 *   bun server.mjs
 *
 * 做三件事：
 *   1. 把 NeteaseCloudMusicApi 挂到 /api/netease 下（不额外占端口）
 *   2. 托管 dist 里的静态文件，路由交给前端
 *   3. 文本资源按需 gzip，带哈希的静态资源长缓存
 *
 * 环境变量：
 *   PORT     监听端口，默认 4000
 *   HOST     监听地址，默认 0.0.0.0
 */

import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { handleMusicdlRequest } from "./scripts/musicdl-bridge.mjs";
import { handleTaskRequest } from "./scripts/task-manager.mjs";

const require = createRequire(import.meta.url);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || "0.0.0.0";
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

/** 压缩结果按文件缓存，静态资源在容器生命周期里不会变 */
const gzipCache = new Map();

function compress(filePath, buffer) {
  if (gzipCache.has(filePath)) return gzipCache.get(filePath);
  const result = typeof Bun !== "undefined" ? Buffer.from(Bun.gzipSync(buffer, { level: 6 })) : gzipSync(buffer, { level: 6 });
  gzipCache.set(filePath, result);
  return result;
}

function safePath(urlPath) {
  try {
    const decoded = decodeURIComponent(urlPath.split("?")[0]);
    const resolved = path.resolve(DIST, `.${decoded}`);
    // 防目录穿越：只允许 dist 内部的文件
    if (resolved !== DIST && !resolved.startsWith(DIST + path.sep)) return null;
    return resolved;
  } catch {
    return null;
  }
}

function sendFile(req, res, filePath, { cache = false } = {}) {
  const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  const stats = statSync(filePath);

  const headers = {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": cache
      ? "public, max-age=31536000, immutable"
      : "no-cache"
  };

  const acceptsGzip = /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  if (acceptsGzip && COMPRESSIBLE.test(type) && stats.size > 1024) {
    const body = compress(filePath, readFileSync(filePath));
    headers["Content-Encoding"] = "gzip";
    headers["Content-Length"] = body.length;
    headers["Vary"] = "Accept-Encoding";
    res.writeHead(200, headers);
    return res.end(req.method === "HEAD" ? undefined : body);
  }

  headers["Content-Length"] = stats.size;
  res.writeHead(200, headers);
  if (req.method === "HEAD") return res.end();
  return createReadStream(filePath).pipe(res);
}

function notFound(res) {
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("404");
}

async function main() {
  if (!existsSync(path.join(DIST, "index.html"))) {
    console.error("找不到 dist/index.html，先执行构建：bun run build");
    process.exit(1);
  }

  // 接口服务以中间件形式接入，不单独监听端口
  let serveNcmApi;
  try {
    ({ serveNcmApi } = require("NeteaseCloudMusicApi"));
  } catch {
    console.error("缺少接口服务模块 NeteaseCloudMusicApi，先装一次：bun add NeteaseCloudMusicApi");
    process.exit(1);
  }

  const api = await serveNcmApi({ port: 0, host: "127.0.0.1", checkVersion: false });
  api.server.close();

  const indexFile = path.join(DIST, "index.html");

  const server = createServer(async (req, res) => {
    const url = req.url || "/";

    if (url === "/healthz") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("ok");
    }

    if (await handleTaskRequest(req, res, { neteaseApiBase: `http://127.0.0.1:${PORT}${API_PREFIX}` })) {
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
      const target = safePath(url);
      if (target && existsSync(target) && statSync(target).isFile()) {
        // 带哈希的资源名不会变，可以放心长缓存
        const hashed = target.includes(`${path.sep}assets${path.sep}`);
        return sendFile(req, res, target, { cache: hashed });
      }

      // 资源类请求找不到就是真找不到，不要拿首页糊弄
      const cleanPath = url.split("?")[0];
      const ext = path.extname(cleanPath).toLowerCase();
      if (cleanPath.startsWith("/assets/") || (ext && MIME[ext])) return notFound(res);

      // 其余路径都交给前端路由
      return sendFile(req, res, indexFile);
    } catch (error) {
      console.error("读取文件失败：", error);
      return notFound(res);
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`服务已启动：http://${HOST}:${PORT}`);
    console.log(`接口地址：${API_PREFIX}`);
  });

  const shutdown = () => {
    console.log("正在关闭…");
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error("启动失败：", error);
  process.exit(1);
});
