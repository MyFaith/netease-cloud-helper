# 云盘匹配 · 网易云音乐

把云盘里上传的音乐文件，和网易云音乐里的歌曲对上号的工具。歌曲一旦关联成功，手机上就能正常播放、加到歌单里。

## 能做什么

- **云盘管理**：查看全部云盘文件、搜索、按「待关联 / 已关联」筛选、批量删除、拖拽上传（带进度、可中止、可重试）。
- **歌单浏览**：左侧歌单列表可搜索，右侧歌曲可过滤、翻页；点一首歌就能试听，也可以直接从歌单里反查云盘文件。
- **两种匹配方式**：给云盘文件挑歌曲（搜索或直接填歌曲编号），或给歌曲挑云盘文件（按文件名筛选）。
- **试听**：底部常驻播放器，用于确认匹配结果是否正确。
- **登录**：扫码、账号密码、粘贴登录信息三种方式。

## 技术栈

Vue 3 + Vite + Pinia + Naive UI，样式基于一套自建的深色设计令牌（颜色、间距、圆角、动效），见 `src/styles/`。

## 本地运行

```bash
pnpm install
pnpm dev
```

`pnpm dev` 会一次把两件事都做了：

- 启动网易云音乐接口服务（默认 `http://127.0.0.1:3000`）
- 启动页面开发服务器，并把 `/api/netease` 代理到接口服务

首次运行会用 npx 拉取接口服务（约 6MB，之后走缓存）；如果项目里自己装了
`NeteaseCloudMusicApi`，会优先用本地那份。

只想起一半：

```bash
pnpm dev:web    # 只起页面，接口自己另开
pnpm dev:api    # 只起接口服务
```

改端口：

```bash
pnpm dev --port 5199          # 页面端口
pnpm dev --api-port 3001      # 接口端口（页面会自动跟着改）
```

如果接口端口上已经有服务在跑，脚本不会重复启动，直接复用。

不想用脚本时也可以手动控制：

```bash
npx NeteaseCloudMusicApi
vite
```

## 构建

```bash
pnpm build
pnpm preview
```

## Docker

```bash
docker build -t netease-cloud-helper .
docker run -d --name NeteaseCloudHelper -p 4000:4000 netease-cloud-helper
```

打开 `http://localhost:4000` 即可，页面和接口都在这一张镜像里：

- 一个进程同时提供页面和接口，不需要 nginx，也不占第二个端口
- 镜像内已装好网易云音乐接口服务（`NeteaseCloudMusicApi`），启动时挂在 `/api/netease`
- 换端口：`docker run -e PORT=8080 -p 8080:8080 ...`
- 默认走国内 npm 镜像，要用官方源：`docker build --build-arg NPM_REGISTRY=https://registry.npmjs.org .`
- 镜像启动后自带健康检查（`/healthz`），`docker ps` 能看到状态

也可以直接用已发布的镜像：

```bash
docker run -d --name NeteaseCloudHelper -p 4000:4000 myfaith/netease-cloud-helper:latest
```

## 生产运行（不用 Docker）

```bash
npm ci
npm run build
npm start
```

`npm start` 跑的是 `server.mjs`，同样是一个进程提供页面和接口，默认端口 4000。

## 目录结构

```
src/
  api/          按业务拆分的接口调用
  components/
    common/     空状态、封面、登录引导、数字卡片
    layout/     应用外壳、侧栏、顶栏
    login/      登录弹窗
    match/      匹配弹窗（云盘 ↔ 歌曲 双向）
    player/     底部试听播放器
    upload/     上传弹窗
  styles/       设计令牌、基础样式、组件库主题
  stores/       账号、播放器、界面偏好
  utils/        请求、格式化、数据整形
  views/        概览 / 歌单 / 云盘
```

## 说明

- 登录信息只保存在浏览器本地，不会上传到别处。
- 当前版本只提供深色主题。
