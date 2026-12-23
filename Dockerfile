# syntax=docker/dockerfile:1

# ============================================================
# 1. 构建前端静态文件（Bun）
# ============================================================
FROM --platform=$BUILDPLATFORM oven/bun:1-alpine AS build
WORKDIR /app

# 国内网络默认走镜像源，需要官方源时：
#   docker build --build-arg NPM_REGISTRY=https://registry.npmjs.org .
ARG NPM_REGISTRY=https://registry.npmmirror.com

# 依赖单独成层，改代码不用重装
COPY package.json bun.lock* ./
RUN bun install --registry "$NPM_REGISTRY"

COPY index.html vite.config.js ./
COPY public ./public
COPY scripts ./scripts
COPY src ./src
RUN bun run build && bun run generate:ncm

# ============================================================
# 2. 运行：一个 Bun 进程同时提供页面、网易云接口和 musicdl 下载桥接
# ============================================================
FROM oven/bun:1-slim AS runtime
WORKDIR /app

ARG NPM_REGISTRY=https://registry.npmmirror.com
ARG PIP_INDEX_URL=https://mirrors.aliyun.com/pypi/simple/
ENV NODE_ENV=production \
    PORT=4000 \
    AUTO_OPEN=false \
    PYTHON_BIN=python3

# 安装 Python 与 musicdl（Debian slim 可直接复用 manylinux 预编译轮子，安装后移除 pip 减小体积）
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 ca-certificates \
 && apt-get install -y --no-install-recommends python3-pip \
 && pip3 install --no-cache-dir --break-system-packages -i "$PIP_INDEX_URL" musicdl \
 && apt-get purge -y --auto-remove python3-pip \
 && rm -rf /var/lib/apt/lists/* /root/.cache/pip

# 接口服务随镜像一起装好，启动时由 server.mjs 挂到 /api/netease
COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile --registry "$NPM_REGISTRY" \
 && bun pm cache rm \
 && chown -R bun:bun /app

COPY --from=build --chown=bun:bun /app/dist ./dist
COPY --from=build --chown=bun:bun /app/scripts/ncm-modules.generated.mjs ./scripts/
COPY --chown=bun:bun server.mjs ./
COPY --chown=bun:bun scripts/download_music.py scripts/downloader-command.mjs scripts/musicdl-bridge.mjs scripts/task-manager.mjs ./scripts/

USER bun
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/healthz').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["bun", "server.mjs"]
