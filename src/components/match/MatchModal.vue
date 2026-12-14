<template>
  <div v-if="show" class="modal-backdrop" @click.self="!submitting && close()">
    <div class="modal-card" style="max-width: 740px" role="dialog" aria-modal="true">
      <div class="modal-card__head">
        <div>
          <h2 class="head__title">{{ mode === "cloud" ? "给云盘文件对上歌曲" : "给这首歌找云盘文件" }}</h2>
          <p class="head__sub">
            {{ mode === "cloud"
              ? "先搜到正确的歌曲，再确认关联，网易云就会把它认成这首。"
              : "可以从云盘已有文件里挑，也可以直接上传新文件并自动绑定。" }}
          </p>
        </div>
        <button v-if="!submitting" type="button" class="icon-btn" aria-label="关闭" @click="close">
          <CloseIcon class="icon" />
        </button>
      </div>

      <div class="modal-card__body">
        <div class="source">
          <template v-if="mode === 'cloud'">
            <CoverArt :src="source?.cover" :size="48" />
            <div class="source__text">
              <p class="source__title truncate">{{ source?.songName || source?.fileName || "云盘文件" }}</p>
              <p class="source__meta truncate">
                {{ source?.artistText || "还没有关联歌曲" }} · {{ formatBytes(source?.size) }} ·
                {{ formatDate(source?.addTime) }}
              </p>
            </div>
            <span class="tag" :class="source?.matched ? 'tag--success' : 'tag--warning'">
              {{ source?.matched ? "已关联" : "待关联" }}
            </span>
          </template>

          <template v-else>
            <CoverArt :src="source?.cover" :size="48" />
            <div class="source__text">
              <p class="source__title truncate">{{ source?.name }}</p>
              <p class="source__meta truncate">{{ source?.artistText }} · {{ source?.album }}</p>
            </div>
            <span class="tag tag--info">歌单歌曲</span>
          </template>
        </div>

        <!-- 云盘 → 歌曲 -->
        <section v-if="mode === 'cloud'" class="picker">
          <div class="searchbar">
            <div class="input-wrap" style="flex: 1">
              <SearchIcon class="input-wrap__icon" />
              <input
                v-model="keyword"
                type="text"
                class="input"
                placeholder="输入歌名或歌手，回车搜索"
                @keyup.enter="runSearch(1)"
              />
              <button v-if="keyword" type="button" class="input-wrap__clear" @click="keyword = ''">
                <CloseIcon style="width: 12px; height: 12px" />
              </button>
            </div>
            <button type="button" class="btn" :disabled="searching" @click="runSearch(1)">
              {{ searching ? "搜索中…" : "搜索" }}
            </button>
          </div>

          <div class="manual">
            <button type="button" class="manual__toggle" @click="showManual = !showManual">
              <ChevronUpIcon v-if="showManual" style="width: 14px; height: 14px" />
              <ChevronDownIcon v-else style="width: 14px; height: 14px" />
              我知道歌曲编号
            </button>
            <input
              v-if="showManual"
              v-model="manualId"
              type="text"
              class="input input--sm manual__input"
              placeholder="填歌曲编号，例如 1901371647"
              @input="onManualInput"
            />
          </div>

          <div class="results" role="group" aria-label="搜索结果">
            <div v-if="searching" class="results__state">
              <span class="loading-row"><span class="spinner" aria-hidden="true" />正在查找…</span>
            </div>

            <template v-else-if="results.length">
              <button
                v-for="song in results"
                :key="song.id"
                type="button"
                class="row"
                :class="{ 'row--active': selectedSong?.id === song.id }"
                @click="selectedSong = song"
              >
                <span class="row__radio" aria-hidden="true" />
                <CoverArt :src="song.cover" :size="40" />
                <span class="row__text">
                  <span class="row__title truncate">{{ song.name }}</span>
                  <span class="row__meta truncate">{{ song.artistText }} · {{ song.album }}</span>
                </span>
                <span class="row__time num">{{ formatDuration(song.duration) }}</span>
              </button>
            </template>

            <div v-else class="results__state">
              <SearchIcon class="icon" />
              <span>{{ searched ? "没有找到，换个关键词试试" : "输入关键词开始搜索" }}</span>
            </div>
          </div>

          <PaginationBar
            v-if="total > pageSize"
            :page="page"
            :page-count="Math.ceil(total / pageSize)"
            @update:page="runSearch"
          />
        </section>

        <!-- 歌曲 → 云盘文件 / 上传并自动匹配 -->
        <section v-else class="picker">
          <div class="segmented" style="align-self: flex-start">
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': songTab === 'existing' }"
              @click="songTab = 'existing'"
            >
              从云盘选择
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': songTab === 'upload' }"
              @click="songTab = 'upload'"
            >
              上传并自动匹配
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': songTab === 'auto' }"
              @click="songTab = 'auto'"
            >
              自动下载并匹配
            </button>
          </div>

          <template v-if="songTab === 'existing'">
            <div class="searchbar">
              <div class="input-wrap" style="flex: 1">
                <SearchIcon class="input-wrap__icon" />
                <input
                  v-model="fileKeyword"
                  type="text"
                  class="input"
                  placeholder="按文件名筛选"
                />
                <button v-if="fileKeyword" type="button" class="input-wrap__clear" @click="fileKeyword = ''">
                  <CloseIcon style="width: 12px; height: 12px" />
                </button>
              </div>
              <button type="button" class="btn" :disabled="filesLoading" @click="loadFiles">
                {{ filesLoading ? "读取中…" : "刷新列表" }}
              </button>
            </div>

            <div class="results" role="group" aria-label="云盘文件">
              <div v-if="filesLoading" class="results__state">
                <span class="loading-row"><span class="spinner" aria-hidden="true" />正在读取云盘…</span>
              </div>

              <template v-else-if="filteredFiles.length">
                <button
                  v-for="file in filteredFiles"
                  :key="file.id"
                  type="button"
                  class="row"
                  :class="{ 'row--active': selectedFile?.id === file.id }"
                  @click="selectedFile = file"
                >
                  <span class="row__radio" aria-hidden="true" />
                  <CoverArt :src="file.cover" :size="40" />
                  <span class="row__text">
                    <span class="row__title truncate">{{ file.fileName }}</span>
                    <span class="row__meta truncate">
                      {{ file.matched ? file.songName : "未关联歌曲" }} · {{ formatBytes(file.size) }}
                    </span>
                  </span>
                  <span v-if="file.matched" class="tag tag--success">已关联</span>
                </button>
              </template>

              <div v-else class="results__state">
                <CloudIcon class="icon" />
                <span>{{ files.length ? "没有匹配的文件名" : "云盘里还没有文件" }}</span>
              </div>
            </div>

            <p class="hint">共 {{ files.length }} 个文件{{ filesTruncated ? "（仅显示前 3000 个）" : "" }}</p>
          </template>

          <template v-else-if="songTab === 'upload'">
            <label
              class="dropzone"
              :class="{ 'dropzone--active': dragging, 'dropzone--disabled': submitting }"
              @dragover.prevent="!submitting && (dragging = true)"
              @dragleave.prevent="dragging = false"
              @drop.prevent="onDropUpload"
            >
              <input
                type="file"
                accept="audio/*,.mp3,.flac,.wav,.m4a,.ape,.ogg,.aac"
                style="display: none"
                :disabled="submitting"
                @change="onPickUploadInput"
              />
              <UploadIcon style="width: 26px; height: 26px; color: var(--primary)" />
              <p class="dropzone__title">选择或拖入本地音乐文件</p>
              <p class="dropzone__hint">支持 MP3 / FLAC / WAV / M4A，上传后自动绑定到当前歌曲</p>
            </label>

            <div v-if="uploadFile" class="source">
              <FileIcon class="icon" />
              <div class="source__text">
                <p class="source__title truncate">{{ uploadFile.name }}</p>
                <p class="source__meta">
                  {{ formatBytes(uploadFile.size) }}
                  <template v-if="uploadStage">{{ uploadStage }}</template>
                </p>
              </div>
              <button v-if="!submitting" type="button" class="btn btn--sm btn--ghost" @click="uploadFile = null">
                移除
              </button>
            </div>

            <div v-if="submitting" class="progress">
              <div class="progress__bar" :style="{ width: `${uploadProgress}%` }" />
            </div>
          </template>

          <template v-else>
            <div class="source">
              <CloudDownloadIcon style="width: 24px; height: 24px; color: var(--primary); flex-shrink: 0" />
              <div class="source__text">
                <p class="source__title truncate">自动检索免费无损音源（优先 FLAC）</p>
                <p class="source__meta">
                  <template v-if="autoStage">{{ autoStage }}</template>
                  <template v-else>将通过 musicdl 搜索「{{ source?.name }} - {{ source?.artistText }}」，下载后自动上传云盘并关联。</template>
                </p>
              </div>
            </div>

            <div v-if="submitting" class="progress">
              <div class="progress__bar" :style="{ width: `${uploadProgress}%` }" />
            </div>
          </template>
        </section>
      </div>

      <div class="modal-card__foot">
        <div class="footer">
          <p class="footer__picked truncate">
            <template v-if="mode === 'cloud'">
              {{ selectedSong ? `已选：${selectedSong.name} — ${selectedSong.artistText}` : "还没有选择歌曲" }}
            </template>
            <template v-else-if="songTab === 'upload'">
              {{ uploadFile ? `待上传：${uploadFile.name}` : "请先选择一个本地音频文件" }}
            </template>
            <template v-else-if="songTab === 'auto'">
              {{ submitting ? autoStage || "正在处理…" : "点击右侧按钮即可自动下载并关联" }}
            </template>
            <template v-else>
              {{ selectedFile ? `已选：${selectedFile.fileName}` : "还没有选择文件" }}
            </template>
          </p>
          <div class="footer__actions">
            <button v-if="submitting && uploadController" type="button" class="btn" @click="cancelUpload">
              {{ songTab === "auto" ? "中止" : "中止上传" }}
            </button>
            <button v-else type="button" class="btn" :disabled="submitting" @click="close">取消</button>
            <button type="button" class="btn btn--primary" :disabled="!canSubmit || submitting" @click="confirm">
              {{
                submitting
                  ? "处理中…"
                  : mode === "song" && songTab === "upload"
                    ? "上传并关联"
                    : mode === "song" && songTab === "auto"
                      ? "自动下载并关联"
                      : "确认关联"
              }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import {
  ChevronDownOutline as ChevronDownIcon,
  ChevronUpOutline as ChevronUpIcon,
  CloseOutline as CloseIcon,
  CloudDownloadOutline as CloudDownloadIcon,
  CloudOutline as CloudIcon,
  CloudUploadOutline as UploadIcon,
  DocumentOutline as FileIcon,
  SearchOutline as SearchIcon
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";
import { useTaskStore } from "@/stores/tasks";
import * as cloudApi from "@/api/cloud";
import * as searchApi from "@/api/search";
import { formatBytes, formatDate, formatDuration } from "@/utils/format";
import { normalizeCloudFile } from "@/utils/models";
import { useMessage } from "@/utils/feedback";
import CoverArt from "@/components/common/CoverArt.vue";
import PaginationBar from "@/components/common/PaginationBar.vue";

const emit = defineEmits(["matched"]);
const message = useMessage();
const userStore = useUserStore();
const taskStore = useTaskStore();

const show = ref(false);
const mode = ref("cloud");
const source = ref(null);

const keyword = ref("");
const results = ref([]);
const searching = ref(false);
const searched = ref(false);
const page = ref(1);
const pageSize = 10;
const total = ref(0);
const selectedSong = ref(null);
const showManual = ref(false);
const manualId = ref("");

const songTab = ref("existing");
const files = ref([]);
const filesLoading = ref(false);
const filesTruncated = ref(false);
const fileKeyword = ref("");
const selectedFile = ref(null);

const dragging = ref(false);
const uploadFile = ref(null);
const uploadProgress = ref(0);
const uploadStage = ref("");
const autoStage = ref("");
const uploadController = ref(null);

const submitting = ref(false);

const filteredFiles = computed(() => {
  const word = fileKeyword.value.trim().toLowerCase();
  if (!word) return files.value;
  return files.value.filter((file) => file.fileName.toLowerCase().includes(word));
});

const canSubmit = computed(() => {
  if (mode.value === "cloud") return Boolean(selectedSong.value?.id);
  if (songTab.value === "upload") return Boolean(uploadFile.value);
  if (songTab.value === "auto") return Boolean(source.value?.id);
  return Boolean(selectedFile.value?.id);
});

function open(payload) {
  const target = payload.row || payload.song;
  if (payload.mode === "song" && target?.available) {
    message.warning("这首歌已有版权，只有无版权歌曲才需要匹配云盘");
    return;
  }
  mode.value = payload.mode;
  source.value = { ...target };
  show.value = true;
  resetPickers();
  if (payload.mode === "cloud") {
    keyword.value = cleanName(target.songName || target.fileName || "");
    if (keyword.value) runSearch(1);
  } else {
    loadFiles();
  }
}

function close() {
  if (submitting.value) return;
  show.value = false;
  reset();
}

function cleanName(value) {
  return String(value)
    .replace(/\.(mp3|flac|wav|m4a|ape|ogg|aac)$/i, "")
    .replace(/^\s*\d+[\s._-]+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

async function runSearch(nextPage = 1) {
  const word = keyword.value.trim();
  if (!word) {
    message.info("先输入歌名或歌手");
    return;
  }
  page.value = nextPage;
  searching.value = true;
  searched.value = true;
  try {
    const data = await searchApi.searchSongs(word, nextPage, pageSize);
    results.value = data.songs;
    total.value = data.total;
    if (nextPage === 1) selectedSong.value = data.songs[0] || null;
  } catch (error) {
    message.error(error.message);
  } finally {
    searching.value = false;
  }
}

function onManualInput(e) {
  const id = Number(String(e.target.value || "").replace(/\D/g, ""));
  selectedSong.value = id ? { id, name: `编号 ${id}`, artistText: "手动指定" } : null;
}

async function loadFiles() {
  filesLoading.value = true;
  const collected = [];
  let current = 1;
  try {
    while (collected.length < 3000) {
      // eslint-disable-next-line no-await-in-loop
      const data = await cloudApi.getList(current, 1000);
      const list = Array.isArray(data.data) ? data.data : [];
      collected.push(...list.map(normalizeCloudFile));
      if (!data.hasMore || list.length < 1000) break;
      current += 1;
    }
    filesTruncated.value = collected.length >= 3000;
    files.value = collected.sort((a, b) => Number(a.matched) - Number(b.matched));
  } catch (error) {
    message.error(error.message);
  } finally {
    filesLoading.value = false;
  }
}

function selectLocalFile(raw) {
  if (!raw) return;
  if (raw.size > 300 * 1024 * 1024) {
    message.warning(`「${raw.name}」超过 300MB，暂不支持上传`);
    return;
  }
  uploadFile.value = raw;
  uploadProgress.value = 0;
  uploadStage.value = "";
}

function onPickUploadInput(e) {
  selectLocalFile(e.target.files?.[0]);
  e.target.value = "";
}

function onDropUpload(e) {
  dragging.value = false;
  if (submitting.value) return;
  selectLocalFile(e.dataTransfer?.files?.[0]);
}

function cancelUpload() {
  uploadController.value?.abort();
}

async function resolveUploadedSid(uploadBody, fileName) {
  const directId = uploadBody?.privateCloud?.songId || uploadBody?.songId;
  if (directId && String(directId) !== "0") return directId;
  const listRes = await cloudApi.getList(1, 20);
  const hit = (listRes?.data || []).find((item) => item.fileName === fileName);
  return hit?.songId || null;
}

async function confirm() {
  if (!canSubmit.value) return;
  submitting.value = true;
  try {
    if (mode.value === "song" && songTab.value === "auto") {
      taskStore.enqueueAutoMatch(source.value, { open: true });
      message.info(`已将「${source.value.name}」加入任务中心`);
      show.value = false;
      return;
    }

    if (mode.value === "song" && songTab.value === "upload") {
      taskStore.enqueueUploadAndMatch(uploadFile.value, source.value, { open: true });
      message.info(`已将「${source.value.name}」加入任务中心后台上传并关联`);
      show.value = false;
      return;
    }

    const sid = mode.value === "cloud" ? source.value.id : selectedFile.value.id;
    const asid = mode.value === "cloud" ? selectedSong.value.id : source.value.id;
    await cloudApi.match(userStore.userId, sid, asid);
    message.success("关联成功，网易云里已经能认出这首歌了");
    show.value = false;
    emit("matched");
  } catch (error) {
    if (error.message === "已取消") message.info("已中止上传");
    else message.error(error.message);
  } finally {
    uploadController.value = null;
    uploadStage.value = "";
    autoStage.value = "";
    submitting.value = false;
  }
}

function resetPickers() {
  keyword.value = "";
  results.value = [];
  searched.value = false;
  page.value = 1;
  total.value = 0;
  selectedSong.value = null;
  showManual.value = false;
  manualId.value = "";
  songTab.value = "existing";
  files.value = [];
  fileKeyword.value = "";
  selectedFile.value = null;
  uploadFile.value = null;
  uploadProgress.value = 0;
  uploadStage.value = "";
  autoStage.value = "";
  uploadController.value = null;
  dragging.value = false;
}

function reset() {
  resetPickers();
  source.value = null;
}

defineExpose({ open });
</script>

<style scoped>
.head__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.head__sub {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text-3);
}

.source {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.source__text {
  min-width: 0;
  flex: 1;
}

.source__title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.source__meta {
  margin: 0;
  font-size: 12px;
  color: var(--text-3);
}

.picker {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 14px;
}

.searchbar {
  display: flex;
  gap: 8px;
}

.manual {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.manual__toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  font-size: 12px;
  color: var(--text-3);
}

.manual__toggle:hover {
  color: var(--text-1);
}

.manual__input {
  max-width: 320px;
}

.results {
  display: flex;
  flex-direction: column;
  height: 292px;
  overflow-y: auto;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.results__state {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-3);
}

.row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.row:last-child {
  border-bottom: 0;
}

.row:hover {
  background: var(--bg-hover);
}

.row--active {
  background: var(--primary-soft);
}

.row__radio {
  flex: none;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
}

.row--active .row__radio {
  border-color: var(--primary);
  box-shadow: inset 0 0 0 3px var(--primary);
}

.row__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.row__title {
  font-size: 13px;
}

.row__meta {
  font-size: 12px;
  color: var(--text-3);
}

.row__time {
  flex: none;
  font-size: 12px;
  color: var(--text-3);
}

.hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-3);
}

.dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 22px 12px;
  border-radius: 10px;
  border: 1px dashed var(--border-strong);
  text-align: center;
  cursor: pointer;
}

.dropzone:hover:not(.dropzone--disabled),
.dropzone--active {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.dropzone--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dropzone__title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.dropzone__hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-3);
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.footer__picked {
  margin: 0;
  min-width: 0;
  font-size: 13px;
  color: var(--text-2);
}

.footer__actions {
  display: flex;
  flex: none;
  gap: 8px;
}
</style>
