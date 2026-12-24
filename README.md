# 云盘助手 · 网易云音乐

让网易云音乐歌单里「变灰 / 无版权」的歌曲重新可听的工具。

你可以把本地音乐上传到网易云音乐云盘并关联到对应歌曲，也可以直接在歌单里对无版权歌曲一键自动下载、上传并完成关联；关联成功后，手机和电脑端都能正常播放。

---

## 宣传视频

### 1. 功能实演版（30 秒 · 1080P）
完整演示「筛选无版权歌曲 → 一键自动下载并关联 → 任务中心实时同步 → 双向精准匹配 → 深浅主题切换与空间清理」全流程。

[![观看宣传视频：功能实演版](docs/videos/promo-ui-walkthrough-cover.jpg)](docs/videos/promo-ui-walkthrough.mp4)

> 点击上方封面图即可查看视频，或直接下载 [promo-ui-walkthrough.mp4](https://github.com/MyFaith/netease-cloud-helper/raw/master/docs/videos/promo-ui-walkthrough.mp4)（5.0 MB）。

### 2. 故事叙事版（30 秒 · 1080P）
以一首变灰的《晴天》为主角，展示它从无版权无法播放，到自动检索、无损下载、上传云盘并重新点亮整张歌单的全过程。

[![观看宣传视频：故事叙事版](docs/videos/promo-song-revival-cover.jpg)](docs/videos/promo-song-revival.mp4)

> 点击上方封面图即可查看视频，或直接下载 [promo-song-revival.mp4](https://github.com/MyFaith/netease-cloud-helper/raw/master/docs/videos/promo-song-revival.mp4)（9.1 MB）。

---

## 界面预览

### 1. 无版权歌曲一键自动下载并关联
筛选歌单中的无版权歌曲，一键发起批量检索、下载、上传与绑定，也可对单曲直接触发或手动关联。

![无版权歌曲一键自动下载并关联](docs/screenshots/playlist-auto-download.png)

### 2. 任务中心实时进度
自动下载、上传与关联全流程后台执行，实时同步进度与格式，支持全部停止、单条取消、失败重试与清空已结束任务。

![任务中心实时进度](docs/screenshots/task-center.png)

### 3. 歌单歌曲关联云盘文件
支持从现有云盘文件中选择绑定，也可直接上传本地文件并自动匹配，或一键自动下载并匹配。

![歌单歌曲关联云盘文件](docs/screenshots/match-song-to-cloud.png)

### 4. 云盘文件搜索匹配歌曲
为待关联的云盘文件搜索网易云曲库中的对应歌曲，也支持直接输入歌曲编号精确绑定。

![云盘文件搜索匹配歌曲](docs/screenshots/match-cloud-to-song.png)

---

## 功能介绍

### 1. 全新界面与双色主题
- **全新视觉改版**：重新设计的简洁卡片与列表排版，信息层级更清晰，桌面端与移动端均可舒适操作。
- **深浅双色模式**：支持**深色模式**与**浅色模式**一键切换（点击顶部右上角主题图标），并自动记住你的选择。
- **快捷搜索**：在歌单和云盘页面支持 `⌘K`（Windows 为 `Ctrl+K`）快速定位到搜索框。

### 2. 个人音乐概览
登录后可在「概览」页一站式查看自己的账号与听歌动态：
- **账号与空间状态**：展示头像、等级、黑胶 VIP 标识、村龄、云盘已用空间与距离下一等级的进度。
- **数据统计**：一目了然展示累计听歌数、云盘曲库数量、歌单数量以及关注/粉丝数。
- **听歌排行与最近播放**：支持在「最近一周」和「所有时间」之间切换听歌排行，也可刷新查看最近播放记录；点击任意歌曲即可直接试听。

### 3. 歌单管理与无版权一键处理
- **歌单快速定位**：左侧歌单列表支持关键词搜索与曲目数量显示，右侧展示歌单封面、总曲数、无版权数量、云盘音源数量以及已恢复官方版权的曲目提示。
- **按版权状态筛选**：支持在**全部**、**无版权**、**已恢复版权**、**有版权**四种状态间快速筛选，并配合歌名、歌手、专辑关键词过滤。
- **自动下载并关联**：在「无版权」筛选视图中，可对当前列表一键发起**自动下载并关联**，系统会自动检索音源、下载音频、上传至云盘并绑定对应歌曲。
- **清理已恢复版权的云盘文件**：当原本无版权的歌曲恢复官方版权后，可在「已恢复版权」筛选视图一键批量清理对应的云盘文件，释放云盘空间。
- **单曲操作**：每首歌曲均支持点击试听，也可手动为其关联或更换云盘文件。

### 4. 任务中心
- **实时进度同步**：顶部导航栏常驻「任务中心」入口，有任务运行时会显示动态图标与进行中的任务数量。
- **全流程可掌控**：面板内实时展示每首歌的当前阶段、进度百分比与音频格式，支持单条任务**取消**、失败后**重试**、**移除记录**，也支持**全部停止**与**清空已结束**任务。
- **后台持续执行**：关闭任务中心面板不会中断正在进行的任务。

### 5. 云盘曲库与批量上传
- **分类筛选与搜索**：支持按**全部**、**待关联**、**已关联**筛选云盘文件，并支持按文件名、歌曲名或歌手快速搜索。
- **批量管理**：支持多选云盘文件并一键批量删除。
- **拖拽上传**：点击「上传音乐」即可打开上传窗口，支持拖拽或点击选择多个文件，支持 MP3、FLAC、WAV、M4A、APE、OGG、AAC 格式（单个文件不超过 300MB），上传过程实时显示进度，支持随时取消。

### 6. 双向匹配关联
- **从云盘匹配歌曲**：为待关联的云盘文件搜索网易云曲库中的正确歌曲，或直接输入歌曲编号完成精确绑定。
- **从歌单匹配云盘**：为歌单中的歌曲从现有云盘文件里挑选绑定，也支持直接上传新文件并自动完成关联。

### 7. 底部试听播放器
- 点击歌单、排行或最近播放中的任意歌曲，底部即会唤起试听播放器，支持播放/暂停、拖拽进度条、音量调节与一键静音，方便核对关联后的音源是否正确。

### 8. 多种登录方式与本地隐私保护
- 支持**扫码登录**、**账号密码**、**粘贴登录信息**三种方式。
- 登录凭证与界面偏好仅保存在你的本地浏览器中，不会上传到其他地方。

---

## 快速开始

### 方式一：下载可执行文件（推荐）

前往 [Releases](https://github.com/MyFaith/netease-cloud-helper/releases/latest) 下载对应系统的压缩包，解压后直接运行即可，不用安装运行环境（macOS / Linux 压缩包已保留可执行权限）：

| 系统 | 下载文件 |
| --- | --- |
| Windows（64 位） | `netease-cloud-helper-windows-x64.zip` |
| macOS（Apple 芯片） | `netease-cloud-helper-macos-arm64.tar.gz` |
| macOS（Intel 芯片） | `netease-cloud-helper-macos-x64.tar.gz` |
| Linux（64 位） | `netease-cloud-helper-linux-x64.tar.gz` |
| Linux（ARM64） | `netease-cloud-helper-linux-arm64.tar.gz` |

运行后会**自动打开浏览器**，同时在窗口里显示本机访问地址和局域网访问地址，同一网络下的手机或电脑也能用局域网地址打开。关闭窗口或按 `Ctrl+C` 即可停止服务。

- **Windows**：直接双击 exe。首次打开如出现“Windows 已保护你的电脑”，点“更多信息 → 仍要运行”即可。
- **macOS**：打开“终端”，进入下载目录（通常是 `cd ~/Downloads`），根据芯片执行下面的命令（Apple 芯片用 `netease-cloud-helper-macos-arm64`，Intel 芯片用 `netease-cloud-helper-macos-x64`）：
  ```bash
  chmod +x netease-cloud-helper-macos-arm64
  xattr -d com.apple.quarantine netease-cloud-helper-macos-arm64
  ./netease-cloud-helper-macos-arm64
  ```
  如果双击时提示“已损坏，无法打开”，这是因为文件经过浏览器下载后被系统加上了隔离标记，并不是文件真的损坏；按上面的命令去掉隔离标记即可正常运行。程序暂未经过 Apple 公证，所以从网上下载后都需要先执行一次 `xattr -d com.apple.quarantine 文件名`。
- **Linux**：先执行 `chmod +x netease-cloud-helper-linux-x64`，再运行 `./netease-cloud-helper-linux-x64`。
- 部分音源转换音频时可能需要系统已安装 `ffmpeg`。

**常用调整（Windows 可在“系统属性 → 环境变量”里设置，macOS / Linux 在命令前加 `环境变量=值`）：**
- 更换端口：`PORT=8080`（默认 4000）。
- 不想自动打开浏览器：`AUTO_OPEN=false`，或在命令后加 `--no-open`。
- 任务记录和临时下载组件保存在各自系统的用户数据目录中（Windows 为 `%APPDATA%\netease-cloud-helper`，macOS 为 `~/Library/Application Support/netease-cloud-helper`，Linux 为 `~/.local/share/netease-cloud-helper`），删除该目录即可彻底清理。

---

### 方式二：Docker 一键运行

内置运行所需的全部环境（含网页界面、网易云音乐服务及自动下载组件），无需额外配置，一条命令即可启动：

```bash
docker run -d --name NeteaseCloudHelper -p 4000:4000 ghcr.io/myfaith/netease-cloud-helper:latest
```

启动后在浏览器打开 `http://localhost:4000` 即可使用。

**常用调整：**
- **更换访问端口**（例如改为 `8080`）：
  ```bash
  docker run -d --name NeteaseCloudHelper -e PORT=8080 -p 8080:8080 ghcr.io/myfaith/netease-cloud-helper:latest
  ```
- **自行构建镜像**：
  ```bash
  docker build -t netease-cloud-helper .
  docker run -d --name NeteaseCloudHelper -p 4000:4000 netease-cloud-helper
  ```
  构建默认使用国内镜像源以加快下载速度；如在海外网络环境需要切换回官方源，可加上构建参数：
  ```bash
  docker build --build-arg NPM_REGISTRY=https://registry.npmjs.org .
  ```

---

### 方式三：本地直接运行

> 如需在本地运行环境中使用「自动下载并关联」功能，请确保本机已安装 **Python 3**、**ffmpeg** 以及 `musicdl`（`pip3 install musicdl`）；如使用上方可执行文件或 Docker 镜像则已内置下载组件，无需配置 Python。

#### 正式运行
```bash
bun install
bun run build
bun start
```
启动后会自动打开浏览器，并在窗口里显示访问地址（默认 `http://localhost:4000`，可通过 `PORT=8080 bun start` 更换端口）。

#### 本地调试运行
```bash
bun install
bun run dev
```
该命令会同时启动接口服务与本地页面；如需单独启动或指定端口，可使用以下命令：

```bash
bun run dev:web              # 仅启动页面
bun run dev:api              # 仅启动接口服务
bun run dev -- --port 5199   # 指定页面端口
bun run dev -- --api-port 3001  # 指定接口端口
```

---

## 自行构建可执行文件

在对应系统上准备好 [Bun](https://bun.sh)、Python 3，并安装构建依赖：

```bash
python3 -m pip install musicdl pyinstaller
bun install
```

然后一条命令完成打包：

```bash
bun run build:release
```

产物位于 `release/` 目录，文件名形如 `netease-cloud-helper-macos-arm64`、`netease-cloud-helper-linux-x64`、`netease-cloud-helper-windows-x64.exe`。其中已包含网页、接口服务和音乐下载组件，复制到同系统的其他电脑即可直接运行。

也可以分开执行：

```bash
bun run build:downloader   # 把下载器打包成独立程序（需先装好 musicdl、pyinstaller）
bun run build:standalone   # 生成单文件可执行程序
```

`bun run build:standalone -- --target bun-windows-x64` 可指定目标平台（支持 `bun-windows-x64`、`bun-linux-x64`、`bun-linux-arm64`、`bun-darwin-x64`、`bun-darwin-arm64`），但内置下载组件必须与目标平台一致，跨平台构建建议交给下方自动发布流程。若暂时不需要内置下载组件，可加 `-- --no-bundled-downloader`，成品体积更小，但运行电脑需自行安装 Python 3 和 `musicdl`。

---
