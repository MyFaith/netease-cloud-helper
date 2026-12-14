<template>
  <div v-if="show" class="modal-backdrop" @click.self="!uploading && close()">
    <div class="modal-card" style="max-width: 580px" role="dialog" aria-modal="true" aria-label="上传到云盘">
      <div class="modal-card__head">
        <div>
          <h2 class="head__title">上传到云盘</h2>
          <p class="head__sub">传上去之后再和歌曲对上号，手机上就能听了。</p>
        </div>
        <button v-if="!uploading" type="button" class="icon-btn" aria-label="关闭" @click="close">
          <CloseIcon class="icon" />
        </button>
      </div>

      <div class="modal-card__body">
        <label
          class="dropzone"
          :class="{ 'dropzone--active': dragging, 'dropzone--disabled': uploading }"
          @dragover.prevent="!uploading && (dragging = true)"
          @dragleave.prevent="dragging = false"
          @drop.prevent="onDrop"
        >
          <input
            ref="fileInputRef"
            type="file"
            multiple
            accept="audio/*,.mp3,.flac,.wav,.m4a,.ape,.ogg,.aac"
            style="display: none"
            :disabled="uploading"
            @change="onFileInput"
          />
          <span class="drop__icon" aria-hidden="true">
            <UploadIcon style="width: 22px; height: 22px" />
          </span>
          <p class="drop__title">把音乐文件拖到这里</p>
          <p class="drop__hint">也可以点击选择，支持 MP3 / FLAC / WAV / M4A，单个不超过 300MB</p>
        </label>

        <ul v-if="queue.length" class="queue">
          <li v-for="item in queue" :key="item.key" class="file">
            <div class="file__top">
              <FileIcon class="icon file__icon" aria-hidden="true" />
              <div class="file__text">
                <p class="file__name truncate">{{ item.name }}</p>
                <p class="file__meta">
                  {{ formatBytes(item.size) }}
                  <template v-if="item.status === 'failed'"> · {{ item.error }}</template>
                  <template v-else-if="item.status === 'done'"> · 已上传</template>
                  <template v-else-if="item.status === 'uploading'"> · {{ item.progress }}%</template>
                </p>
              </div>
              <span v-if="item.status === 'done'" class="tag tag--success">完成</span>
              <span v-else-if="item.status === 'failed'" class="tag tag--danger">失败</span>

              <template v-else-if="item.status === 'uploading'">
                <span class="tag tag--info">上传中</span>
                <button
                  type="button"
                  class="icon-btn"
                  style="width: 26px; height: 26px"
                  :aria-label="`取消上传 ${item.name}`"
                  @click="cancelItem(item)"
                >
                  <CloseIcon style="width: 14px; height: 14px" />
                </button>
              </template>

              <button
                v-else
                type="button"
                class="icon-btn"
                style="width: 26px; height: 26px"
                :aria-label="`移除 ${item.name}`"
                @click="removeItem(item.key)"
              >
                <CloseIcon style="width: 14px; height: 14px" />
              </button>
            </div>
            <div v-if="item.status !== 'queued'" class="progress" style="height: 3px; margin-top: 8px">
              <div
                class="progress__bar"
                :style="{
                  width: `${item.status === 'done' ? 100 : item.progress}%`,
                  background: item.status === 'failed' ? 'var(--danger)' : undefined
                }"
              />
            </div>
          </li>
        </ul>

        <div v-if="error" class="alert alert--error" style="margin-top: 12px">{{ error }}</div>
      </div>

      <div class="modal-card__foot">
        <div class="footer">
          <span class="footer__count">
            <template v-if="uploading">正在上传，先别关窗口</template>
            <template v-else-if="queue.length">已选 {{ queue.length }} 个文件</template>
            <template v-else>还没有选择文件</template>
          </span>
          <div class="footer__actions">
            <button type="button" class="btn" :disabled="uploading" @click="close">关闭</button>
            <button
              type="button"
              class="btn btn--primary"
              :disabled="!pendingCount || uploading"
              @click="startUpload"
            >
              {{ uploading ? "上传中…" : doneCount && !pendingCount ? "全部完成" : "开始上传" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import {
  CloseOutline as CloseIcon,
  CloudUploadOutline as UploadIcon,
  DocumentOutline as FileIcon
} from "@vicons/ionicons5";
import { formatBytes } from "@/utils/format";
import { useMessage } from "@/utils/feedback";
import { useTaskStore } from "@/stores/tasks";

const emit = defineEmits(["uploaded"]);
const message = useMessage();
const taskStore = useTaskStore();

const MAX_SIZE = 300 * 1024 * 1024;
const MAX_FILES = 10;

const show = ref(false);
const dragging = ref(false);
const uploading = ref(false);
const error = ref("");
const queue = reactive([]);
const fileInputRef = ref(null);

const pendingCount = computed(
  () => queue.filter((item) => item.status === "queued" || item.status === "failed").length
);
const doneCount = computed(() => queue.filter((item) => item.status === "done").length);

function open() {
  reset();
  show.value = true;
}

function close() {
  if (uploading.value) return;
  show.value = false;
  reset();
}

function addFiles(fileList) {
  error.value = "";
  for (const raw of Array.from(fileList || [])) {
    if (queue.length >= MAX_FILES) {
      error.value = `一次最多传 ${MAX_FILES} 个，剩下的下一批再选`;
      break;
    }
    if (raw.size > MAX_SIZE) {
      message.warning(`「${raw.name}」超过 300MB，已跳过`);
      continue;
    }
    const duplicate = queue.some((item) => item.name === raw.name && item.size === raw.size);
    if (duplicate) continue;

    queue.push({
      key: `${raw.name}-${raw.size}-${Math.random().toString(36).slice(2, 7)}`,
      file: raw,
      name: raw.name,
      size: raw.size,
      progress: 0,
      status: "queued",
      error: "",
      controller: null
    });
  }
}

function onFileInput(e) {
  addFiles(e.target.files);
  e.target.value = "";
}

function onDrop(e) {
  dragging.value = false;
  if (uploading.value) return;
  addFiles(e.dataTransfer?.files);
}

function removeItem(key) {
  const index = queue.findIndex((item) => item.key === key);
  if (index >= 0) queue.splice(index, 1);
}

function cancelItem(item) {
  item.controller?.abort();
}

async function uploadOne(item) {
  item.status = "uploading";
  item.progress = 0;
  item.error = "";
  item.controller = new AbortController();
  try {
    await cloudApi.upload(item.file, {
      signal: item.controller.signal,
      onProgress: (event) => {
        if (event.total) {
          item.progress = Math.min(99, Math.round((event.loaded / event.total) * 100));
        }
      }
    });
    item.progress = 100;
    item.status = "done";
  } catch (err) {
    if (item.controller.signal.aborted || err.message === "已取消") {
      item.status = "queued";
      item.progress = 0;
      item.error = "";
      return;
    }
    item.status = "failed";
    item.error = err.message || "上传没成功";
  } finally {
    item.controller = null;
  }
}

async function startUpload() {
  const targets = queue.filter((item) => item.status === "queued" || item.status === "failed");
  if (!targets.length || uploading.value) return;

  const added = await taskStore.enqueueUploadBatch(
    targets.map((item) => item.file),
    { open: true }
  );
  if (added > 0) {
    message.info(`已将 ${added} 个文件加入任务中心后台上传`);
  }
  show.value = false;
  reset();
}

function reset() {
  queue.splice(0, queue.length);
  error.value = "";
  uploading.value = false;
  dragging.value = false;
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

.dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 24px 16px;
  border-radius: 10px;
  border: 1px dashed var(--border-strong);
  text-align: center;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease;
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

.drop__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin-bottom: 4px;
  border-radius: 999px;
  color: var(--primary);
  background: var(--primary-soft);
}

.drop__title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.drop__hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-3);
}

.queue {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 260px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
}

.file {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.file__top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file__icon {
  color: var(--text-3);
}

.file__text {
  flex: 1;
  min-width: 0;
}

.file__name {
  margin: 0;
  font-size: 13px;
}

.file__meta {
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

.footer__count {
  font-size: 12px;
  color: var(--text-3);
}

.footer__actions {
  display: flex;
  gap: 8px;
}
</style>
