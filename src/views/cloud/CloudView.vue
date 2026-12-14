<template>
  <AuthRequired
    v-if="!userStore.isLoggedIn"
    title="登录后管理你的音乐云盘"
    description="查看云盘文件、批量上传、清理重复文件，或手动匹配目标歌曲。"
  />

  <div v-else class="cloud-page">
    <div class="card card--sm cloud-head">
      <div>
        <h2 class="cloud-head__title">{{ headingLabel }}</h2>
        <p class="cloud-head__sub">{{ summary }}</p>
      </div>

      <div class="cloud-head__actions">
        <button type="button" class="btn" :disabled="loading" @click="loadAll">
          <RefreshIcon class="icon" />
          <span>{{ loading ? "刷新中…" : "刷新" }}</span>
        </button>
        <button type="button" class="btn btn--primary" @click="uploadRef?.open()">
          <UploadIcon class="icon" />
          <span>上传音乐</span>
        </button>
      </div>
    </div>

    <div class="toolbar">
      <div class="input-wrap" style="width: min(320px, 100%)">
        <SearchIcon class="input-wrap__icon" />
        <input
          ref="searchRef"
          v-model="keyword"
          type="text"
          class="input"
          placeholder="搜文件名、歌曲或歌手 (⌘K)"
        />
        <button v-if="keyword" type="button" class="input-wrap__clear" @click="keyword = ''">
          <CloseIcon style="width: 12px; height: 12px" />
        </button>
      </div>

      <div class="segmented" role="group" aria-label="按关联状态筛选">
        <button
          type="button"
          class="segmented__btn"
          :class="{ 'segmented__btn--active': filter === 'all' }"
          @click="filter = 'all'"
        >
          全部
        </button>
        <button
          type="button"
          class="segmented__btn"
          :class="{ 'segmented__btn--active': filter === 'unmatched' }"
          @click="filter = 'unmatched'"
        >
          待关联
        </button>
        <button
          type="button"
          class="segmented__btn"
          :class="{ 'segmented__btn--active': filter === 'matched' }"
          @click="filter = 'matched'"
        >
          已关联
        </button>
      </div>

      <div v-if="selected.size" class="bulk">
        <span class="num">已选 {{ selected.size }} 项</span>
        <button type="button" class="btn btn--sm btn--ghost" @click="selected = new Set()">取消</button>
        <button type="button" class="btn btn--sm btn--danger" :disabled="deleting" @click="removeSelected">
          <TrashIcon style="width: 14px; height: 14px" />
          <span>{{ deleting ? "删除中…" : "删除所选" }}</span>
        </button>
      </div>
    </div>

    <div v-if="truncated" class="alert">
      云盘文件较多，当前仅载入最近的前 {{ MAX_FILES }} 个文件。
    </div>

    <div v-if="loadError" class="alert alert--error">
      <div>云盘没读出来：{{ loadError }}</div>
      <button type="button" class="btn btn--sm btn--primary" style="margin-top: 8px" @click="loadAll">
        再试一次
      </button>
    </div>

    <div v-else class="table-wrap">
      <div v-if="loading" class="table-state">
        <span class="loading-row"><span class="spinner" aria-hidden="true" />正在读取云盘…</span>
      </div>

      <EmptyState
        v-else-if="!files.length"
        title="云盘里还没有文件"
        description="点击右上角「上传音乐」，传上去后即可和歌曲绑定。"
      />

      <EmptyState
        v-else-if="!filtered.length"
        title="没有符合条件的文件"
        description="换个关键词或筛选条件试试。"
      />

      <table v-else class="data-table">
        <thead>
          <tr>
            <th style="width: 40px">
              <input
                type="checkbox"
                :checked="allPageSelected"
                :indeterminate="somePageSelected"
                aria-label="全选本页"
                @change="togglePage($event.target.checked)"
              />
            </th>
            <th>文件 / 歌曲</th>
            <th class="col-hide-sm" style="width: 150px">歌手</th>
            <th class="col-hide-md" style="width: 150px">专辑</th>
            <th class="col-hide-md" style="width: 86px">码率</th>
            <th style="width: 88px">大小</th>
            <th class="col-hide-sm" style="width: 110px">上传时间</th>
            <th style="width: 90px; text-align: right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="file in pagedRows" :key="file.id">
            <td>
              <input
                type="checkbox"
                :checked="selected.has(file.id)"
                :aria-label="`选择 ${file.fileName}`"
                @change="toggleRow(file.id)"
              />
            </td>
            <td>
              <div class="file-cell">
                <CoverArt :src="file.cover" :size="38" />
                <div style="min-width: 0">
                  <div class="file-cell__title">
                    <span class="truncate" style="font-weight: 500">{{ file.songName || file.fileName }}</span>
                    <span class="tag" :class="file.matched ? 'tag--success' : 'tag--warning'">
                      {{ file.matched ? "已关联" : "待关联" }}
                    </span>
                  </div>
                  <div class="truncate file-cell__sub">{{ file.fileName }} · {{ extOf(file.fileName) }}</div>
                </div>
              </div>
            </td>
            <td class="col-hide-sm truncate" style="max-width: 150px; color: var(--text-2)">
              {{ file.artistText || "—" }}
            </td>
            <td class="col-hide-md truncate" style="max-width: 150px; color: var(--text-3)">
              {{ file.album || "—" }}
            </td>
            <td class="col-hide-md num" style="color: var(--text-3)">{{ formatBitrate(file.bitrate) }}</td>
            <td class="num" style="color: var(--text-3)">{{ formatBytes(file.size) }}</td>
            <td class="col-hide-sm num" style="color: var(--text-3)">{{ formatDate(file.addTime) }}</td>
            <td style="text-align: right">
              <div style="display: inline-flex; gap: 4px">
                <button
                  type="button"
                  class="icon-btn"
                  :title="file.matched ? '重新关联' : '关联歌曲'"
                  @click="openMatch(file)"
                >
                  <LinkIcon class="icon" />
                </button>
                <button
                  type="button"
                  class="icon-btn icon-btn--danger"
                  title="删除文件"
                  @click="removeOne(file)"
                >
                  <TrashIcon class="icon" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <PaginationBar
      v-if="filtered.length > 0"
      :page="page"
      :page-count="totalPages"
      :page-size="pageSize"
      show-size-picker
      @update:page="onPageChange"
      @update:page-size="onPageSizeChange"
    />

    <MatchModal ref="matchRef" @matched="loadAll" />
    <UploadModal ref="uploadRef" @uploaded="loadAll" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  CloseOutline as CloseIcon,
  LinkOutline as LinkIcon,
  RefreshOutline as RefreshIcon,
  SearchOutline as SearchIcon,
  TrashOutline as TrashIcon,
  CloudUploadOutline as UploadIcon
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";
import { usePrefsStore } from "@/stores/prefs";
import { useTaskStore } from "@/stores/tasks";
import * as cloudApi from "@/api/cloud";
import { formatBitrate, formatBytes, formatDate } from "@/utils/format";
import { normalizeCloudFile } from "@/utils/models";
import { useDialog, useMessage } from "@/utils/feedback";
import AuthRequired from "@/components/common/AuthRequired.vue";
import CoverArt from "@/components/common/CoverArt.vue";
import EmptyState from "@/components/common/EmptyState.vue";
import MatchModal from "@/components/match/MatchModal.vue";
import UploadModal from "@/components/upload/UploadModal.vue";
import PaginationBar from "@/components/common/PaginationBar.vue";

const MAX_FILES = 3000;
const BATCH = 1000;

const userStore = useUserStore();
const prefs = usePrefsStore();
const taskStore = useTaskStore();
const message = useMessage();
const dialog = useDialog();
const route = useRoute();
const router = useRouter();

const keyword = ref("");
const filter = ref("all");
const page = ref(1);
const pageSize = ref(prefs.cloudPageSize);
const files = ref([]);
const loading = ref(true);
const loadError = ref("");
const truncated = ref(false);
const selected = ref(new Set());
const deleting = ref(false);

const matchRef = ref(null);
const uploadRef = ref(null);
const searchRef = ref(null);

const filtered = computed(() => {
  let list = files.value;
  if (filter.value === "matched") list = list.filter((file) => file.matched);
  if (filter.value === "unmatched") list = list.filter((file) => !file.matched);

  const word = keyword.value.trim().toLowerCase();
  if (word) {
    list = list.filter(
      (file) =>
        file.fileName.toLowerCase().includes(word) ||
        file.songName.toLowerCase().includes(word) ||
        file.artistText.toLowerCase().includes(word)
    );
  }
  return list;
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)));
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return filtered.value.slice(start, start + pageSize.value);
});

const allPageSelected = computed(
  () => pagedRows.value.length > 0 && pagedRows.value.every((file) => selected.value.has(file.id))
);
const somePageSelected = computed(
  () => !allPageSelected.value && pagedRows.value.some((file) => selected.value.has(file.id))
);

const matchedCount = computed(() => files.value.filter((file) => file.matched).length);

const headingLabel = computed(() => {
  if (filter.value === "unmatched") return "待关联文件";
  if (filter.value === "matched") return "已关联文件";
  return "全部云盘文件";
});

const summary = computed(() => {
  if (loadError.value) return "还没读到云盘数据";
  const viewAll = filter.value === "all" && !keyword.value.trim();
  if (viewAll) return `共 ${files.value.length} 个文件 · 已关联 ${matchedCount.value} 个`;
  return `筛选出 ${filtered.value.length} 个 · 共 ${files.value.length} 个文件`;
});

function extOf(name) {
  const index = name.lastIndexOf(".");
  return index > 0 ? name.slice(index + 1).toUpperCase() : "音频";
}

function toggleRow(id) {
  const next = new Set(selected.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selected.value = next;
}

function togglePage(checked) {
  const next = new Set(selected.value);
  pagedRows.value.forEach((file) => {
    if (checked) next.add(file.id);
    else next.delete(file.id);
  });
  selected.value = next;
}

function onPageChange(p) {
  page.value = p;
  document.querySelector(".shell__body")?.scrollTo({ top: 0, behavior: "smooth" });
}

function onPageSizeChange(size) {
  pageSize.value = size;
  prefs.cloudPageSize = size;
  page.value = 1;
}

async function loadAll() {
  loading.value = true;
  loadError.value = "";
  const collected = [];
  let current = 1;
  try {
    while (collected.length < MAX_FILES) {
      // eslint-disable-next-line no-await-in-loop
      const data = await cloudApi.getList(current, BATCH);
      const list = Array.isArray(data.data) ? data.data : [];
      collected.push(...list.map(normalizeCloudFile));
      if (!data.hasMore || list.length < BATCH) break;
      current += 1;
    }
    files.value = collected;
    truncated.value = collected.length >= MAX_FILES;
  } catch (error) {
    loadError.value = error.message;
    files.value = [];
  } finally {
    loading.value = false;
  }
}

function openMatch(file) {
  matchRef.value?.open({ mode: "cloud", row: file });
}

function removeOne(file) {
  dialog.warning({
    title: "删除这个文件？",
    content: `「${file.fileName}」会从云盘里删掉，之后需要重新上传。`,
    positiveText: "删除",
    negativeText: "再想想",
    onPositiveClick: () => deleteFiles([file.id])
  });
}

function removeSelected() {
  const count = selected.value.size;
  dialog.warning({
    title: `删除 ${count} 个文件？`,
    content: "删除后需要重新上传才能恢复，歌曲本身不受影响。",
    positiveText: "删除所选",
    negativeText: "再想想",
    onPositiveClick: () => deleteFiles([...selected.value])
  });
}

async function deleteFiles(ids) {
  deleting.value = true;
  let failed = 0;
  try {
    for (let index = 0; index < ids.length; index += 4) {
      const chunk = ids.slice(index, index + 4);
      // eslint-disable-next-line no-await-in-loop
      const results = await Promise.allSettled(chunk.map((id) => cloudApi.remove(id)));
      failed += results.filter((item) => item.status === "rejected").length;
    }

    if (failed) message.warning(`${ids.length - failed} 个已删除，${failed} 个没删掉，稍后再试`);
    else message.success(ids.length > 1 ? `已删除 ${ids.length} 个文件` : "已删除");

    selected.value = new Set();
    await loadAll();
  } finally {
    deleting.value = false;
  }
}

function onKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchRef.value?.focus();
  }
}

watch(
  () => taskStore.cloudCompletedVersion,
  () => {
    if (userStore.isLoggedIn) loadAll();
  }
);

watch([filter, keyword], () => {
  page.value = 1;
  selected.value = new Set();
});

watch(
  () => userStore.isLoggedIn,
  (loggedIn) => {
    if (loggedIn) loadAll();
    else {
      files.value = [];
      selected.value = new Set();
      loadError.value = "";
    }
  }
);

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  if (userStore.isLoggedIn) await loadAll();
  else loading.value = false;

  if (route.query.upload === "1" && userStore.isLoggedIn) {
    uploadRef.value?.open();
    router.replace({ query: {} });
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>

<style scoped>
.cloud-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cloud-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.cloud-head__title {
  margin: 0;
  font-size: 18px;
}

.cloud-head__sub {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--text-3);
}

.cloud-head__actions {
  display: flex;
  gap: 8px;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.bulk {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.table-state {
  padding: 40px 16px;
  text-align: center;
  color: var(--text-3);
  font-size: 13px;
}

.file-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.file-cell__title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.file-cell__sub {
  font-size: 12px;
  color: var(--text-3);
}

@media (max-width: 900px) {
  .col-hide-md {
    display: none;
  }
}

@media (max-width: 640px) {
  .col-hide-sm {
    display: none;
  }
}
</style>
