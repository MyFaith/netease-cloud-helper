# syntax=docker/dockerfile:1

# ============================================================
# 1. 构建前端静态文件
# ============================================================
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app

# 国内网络默认走镜像源，需要官方源时：
#   docker build --build-arg NPM_REGISTRY=https://registry.npmjs.org .
ARG NPM_REGISTRY=https://registry.npmmirror.com
RUN npm config set registry "$NPM_REGISTRY" --location=global

# 依赖单独成层，改代码不用重装
COPY package*.json ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY index.html vite.config.js ./
COPY public ./public
COPY scripts ./scripts
COPY src ./src
RUN npm run build

# ============================================================
# 2. 运行：一个进程同时提供页面、网易云接口和 musicdl 下载桥接
# ============================================================
FROM node:22-slim AS runtime
WORKDIR /app

ARG NPM_REGISTRY=https://registry.npmmirror.com
ARG PIP_INDEX_URL=https://mirrors.aliyun.com/pypi/simple/
ARG NETEASE_API_VERSION=4.34.1

ENV NODE_ENV=production \
    PORT=4000 \
    PYTHON_BIN=python3

# 安装 Python、ffmpeg 与 musicdl（Debian slim 可直接复用 manylinux 预编译轮子）
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-pip ffmpeg ca-certificates \
 && pip3 install --no-cache-dir --break-system-packages -i "$PIP_INDEX_URL" musicdl \
 && rm -rf /var/lib/apt/lists/* /root/.cache/pip

# 接口服务随镜像一起装好，启动时由 server.mjs 挂到 /api/netease
RUN npm config set registry "$NPM_REGISTRY" --location=global \
 && npm install --omit=dev --no-audit --no-fund --no-package-lock "NeteaseCloudMusicApi@${NETEASE_API_VERSION}" \
 && npm cache clean --force \
 && chown -R node:node /app

COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node server.mjs ./
COPY --chown=node:node scripts/download_music.py scripts/musicdl-bridge.mjs scripts/task-manager.mjs ./scripts/

USER node
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/healthz').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["node", "server.mjs"]
