<template>
  <AuthRequired
    v-if="!userStore.isLoggedIn"
    title="登录后查看你的歌单"
    description="可以把歌单里无版权的歌曲单独筛出来，再关联到云盘文件。"
  />

  <div v-else class="playlist-page">
    <aside class="card card--sm playlist-rail">
      <div class="rail__head">
        <strong>我的歌单</strong>
        <span class="tag tag--round">{{ playlists.length }}</span>
      </div>

      <div class="input-wrap" style="margin-bottom: 12px">
        <SearchIcon class="input-wrap__icon" />
        <input v-model="railKeyword" type="text" class="input input--sm" placeholder="搜索歌单" />
        <button v-if="railKeyword" type="button" class="input-wrap__clear" @click="railKeyword = ''">
          <CloseIcon style="width: 12px; height: 12px" />
        </button>
      </div>

      <div v-if="loading.playlists" class="rail__state">
        <span class="loading-row"><span class="spinner" aria-hidden="true" />正在读取歌单…</span>
      </div>

      <div v-else-if="loadError.playlists" class="rail__state">
        <p style="margin: 0 0 8px">{{ loadError.playlists }}</p>
        <button type="button" class="btn btn--sm btn--primary" @click="loadPlaylists">重试</button>
      </div>

      <EmptyState
        v-else-if="!filteredPlaylists.length"
        title="没有找到歌单"
        description="换个关键词试试，或先去网易云音乐创建歌单。"
      />

      <div v-else class="rail__list">
        <button
          v-for="item in filteredPlaylists"
          :key="item.id"
          type="button"
          class="rail__item"
          :class="{ 'rail__item--active': activeId === item.id }"
          @click="selectPlaylist(item)"
        >
          <CoverArt :src="item.cover" :size="28" radius="4px" />
          <span class="rail__item-text">
            <span class="truncate">{{ item.name }}</span>
            <span class="rail__item-count num">{{ item.trackCount }} 首</span>
          </span>
        </button>
      </div>
    </aside>

    <div class="playlist-main">
      <div v-if="!activePlaylist && !loading.playlists" class="card">
        <EmptyState title="还没有选择歌单" description="从左侧挑一个歌单开始。" />
      </div>

      <div v-else class="playlist-stack">
        <div v-if="activePlaylist" class="card card--sm stage-head">
          <div class="stage-head__info">
            <CoverArt :src="activePlaylist.cover" :size="52" radius="8px" />
            <div style="min-width: 0">
              <h2 class="stage-head__title truncate">{{ activePlaylist.name }}</h2>
              <p class="stage-head__sub">
                <span class="num">{{ activePlaylist.trackCount }}</span> 首
                <template v-if="activePlaylist.creator"> · {{ activePlaylist.creator }}</template>
                <template v-if="unavailableCount"> · 无版权 <span class="num">{{ unavailableCount }}</span> 首</template>
                <template v-if="cloudCount"> · 云盘音源 <span class="num">{{ cloudCount }}</span> 首</template>
                <template v-if="cloudOfficialCount">
                  · <span style="color: var(--success)">其中 <span class="num">{{ cloudOfficialCount }}</span> 首官方已有版权</span>
                </template>
              </p>
            </div>
          </div>

          <button type="button" class="btn btn--sm" :disabled="loading.songs" @click="reloadSongs">
            <RefreshIcon style="width: 14px; height: 14px" />
            <span>{{ loading.songs ? "刷新中…" : "刷新" }}</span>
          </button>
        </div>

        <div class="toolbar">
          <div class="input-wrap" style="width: min(320px, 100%)">
            <SearchIcon class="input-wrap__icon" />
            <input
              ref="searchRef"
              v-model="keyword"
              type="text"
              class="input"
              placeholder="在歌单里搜歌名、歌手、专辑 (⌘K)"
            />
            <button v-if="keyword" type="button" class="input-wrap__clear" @click="keyword = ''">
              <CloseIcon style="width: 12px; height: 12px" />
            </button>
          </div>

          <div class="segmented" role="group" aria-label="按版权状态筛选">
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
              :class="{ 'segmented__btn--active': filter === 'unavailable' }"
              @click="filter = 'unavailable'"
            >
              无版权
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': filter === 'cloudOfficial' }"
              @click="filter = 'cloudOfficial'"
            >
              已恢复版权
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': filter === 'available' }"
              @click="filter = 'available'"
            >
              有版权
            </button>
          </div>

          <span class="toolbar__count num">
            <template v-if="keyword || filter !== 'all'">匹配 {{ filteredSongs.length }} 首</template>
            <template v-else>共 {{ songs.length }} 首</template>
          </span>

          <button
            v-if="filter === 'cloudOfficial' && filteredSongs.length"
            type="button"
            class="btn btn--sm btn--danger"
            :disabled="cleaningCloud"
            @click="removeAllOfficialCloud"
          >
            <TrashIcon style="width: 14px; height: 14px" />
            <span>{{ cleaningCloud ? "清理中…" : "清理全部云盘文件" }}</span>
          </button>

          <button
            v-if="filter === 'unavailable' && unavailableFilteredSongs.length"
            type="button"
            class="btn btn--sm btn--primary"
            @click="autoMatchUnavailable"
          >
            <CloudDownloadIcon style="width: 14px; height: 14px" />
            <span>自动下载并关联 ({{ unavailableFilteredSongs.length }})</span>
          </button>
        </div>

        <div v-if="loadError.songs" class="alert alert--error">
          <div>歌曲没读出来：{{ loadError.songs }}</div>
          <button type="button" class="btn btn--sm btn--primary" style="margin-top: 8px" @click="reloadSongs">
            再试一次
          </button>
        </div>

        <div v-else class="table-wrap">
          <div v-if="loading.songs" class="table-state">
            <span class="loading-row"><span class="spinner" aria-hidden="true" />正在读取歌曲…</span>
          </div>

          <EmptyState
            v-else-if="!songs.length"
            title="这个歌单还没有歌"
            description="换一个歌单看看，或者先去网易云音乐里添加歌曲。"
          />

          <EmptyState
            v-else-if="!filteredSongs.length"
            title="没有符合条件的歌"
            description="换个关键词或筛选条件试试。"
          >
            <button type="button" class="btn btn--sm" @click="resetFilters">查看全部</button>
          </EmptyState>

          <table v-else class="data-table">
            <thead>
              <tr>
                <th style="width: 52px">#</th>
                <th>歌曲</th>
                <th style="width: 170px">歌手</th>
                <th class="col-album" style="width: 170px">专辑</th>
                <th class="col-time" style="width: 72px">时长</th>
                <th style="width: 120px; text-align: right">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(song, index) in pagedSongs"
                :key="song.id"
                :style="{ opacity: song.available ? 1 : 0.65, cursor: 'pointer' }"
                @click="play(song)"
              >
                <td class="num" style="color: var(--text-3)">{{ startIndex + index + 1 }}</td>
                <td>
                  <div class="song-cell">
                    <CoverArt :src="song.cover" :size="36" />
                    <span class="truncate" style="font-weight: 500">{{ song.name }}</span>
                    <span v-if="!song.available" class="tag tag--warning">无版权</span>
                    <span v-else-if="song.inCloud && song.officialAvailable === true" class="tag tag--success">
                      云盘 · 官方已有版权
                    </span>
                    <span v-else-if="song.inCloud" class="tag tag--info">云盘</span>
                  </div>
                </td>
                <td class="truncate" style="max-width: 170px; color: var(--text-2)">{{ song.artistText }}</td>
                <td class="col-album truncate" style="max-width: 170px; color: var(--text-3)">{{ song.album }}</td>
                <td class="col-time num" style="color: var(--text-3)">{{ formatDuration(song.duration) }}</td>
                <td style="text-align: right">
                  <div style="display: inline-flex; gap: 4px">
                    <button
                      v-if="!song.available"
                      type="button"
                      class="icon-btn"
                      :title="isTaskActive(song.id) ? '任务中心处理中，点击查看进度' : '自动下载无损并关联'"
                      @click.stop="autoMatchSingle(song)"
                    >
                      <span v-if="isTaskActive(song.id)" class="spinner" aria-hidden="true" />
                      <CloudDownloadIcon v-else class="icon" />
                    </button>
                    <button
                      v-if="!song.available"
                      type="button"
                      class="icon-btn"
                      title="关联云盘文件"
                      @click.stop="openMatch(song)"
                    >
                      <LinkIcon class="icon" />
                    </button>
                    <button
                      v-if="song.inCloud && song.officialAvailable === true"
                      type="button"
                      class="icon-btn icon-btn--danger"
                      title="删除云盘文件"
                      :disabled="cleaningCloud"
                      @click.stop="removeCloudFile(song)"
                    >
                      <TrashIcon class="icon" />
                    </button>
                    <button
                      type="button"
                      class="icon-btn"
                      :title="isPlaying(song) ? '暂停' : '试听'"
                      @click.stop="play(song)"
                    >
                      <PauseIcon v-if="isPlaying(song)" class="icon" />
                      <PlayIcon v-else class="icon" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PaginationBar
          v-if="filteredSongs.length > 0"
          :page="page"
          :page-count="totalPages"
          :page-size="pageSize"
          show-size-picker
          @update:page="onPageChange"
          @update:page-size="onPageSizeChange"
        />
      </div>
    </div>

    <MatchModal ref="matchRef" @matched="onMatched" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import {
  CloseOutline as CloseIcon,
  CloudDownloadOutline as CloudDownloadIcon,
  LinkOutline as LinkIcon,
  PauseOutline as PauseIcon,
  PlayOutline as PlayIcon,
  RefreshOutline as RefreshIcon,
  SearchOutline as SearchIcon,
  TrashOutline as TrashIcon
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";
import { usePlayerStore } from "@/stores/player";
import { usePrefsStore } from "@/stores/prefs";
import { useTaskStore } from "@/stores/tasks";
import * as cloudApi from "@/api/cloud";
import * as playlistApi from "@/api/playlist";
import * as songApi from "@/api/song";
import { formatDuration } from "@/utils/format";
import { normalizeCloudFile } from "@/utils/models";
import { useDialog, useMessage } from "@/utils/feedback";
import AuthRequired from "@/components/common/AuthRequired.vue";
import CoverArt from "@/components/common/CoverArt.vue";
import EmptyState from "@/components/common/EmptyState.vue";
import MatchModal from "@/components/match/MatchModal.vue";
import PaginationBar from "@/components/common/PaginationBar.vue";

const userStore = useUserStore();
const player = usePlayerStore();
const prefs = usePrefsStore();
const taskStore = useTaskStore();
const message = useMessage();
const dialog = useDialog();

const playlists = ref([]);
const activeId = ref(null);
const songs = ref([]);
const keyword = ref("");
const filter = ref("all");
const railKeyword = ref("");
const page = ref(1);
const pageSize = ref(prefs.pageSize);
const loading = reactive({ playlists: true, songs: false });
const loadError = reactive({ playlists: "", songs: "" });
const cleaningCloud = ref(false);
const searchRef = ref(null);
const matchRef = ref(null);

const cache = new Map();
const deletedCloudIds = new Set();
let cloudMapCache = null;
let cloudMapAt = 0;

const activePlaylist = computed(() => playlists.value.find((item) => item.id === activeId.value) || null);

const filteredPlaylists = computed(() => {
  const word = railKeyword.value.trim().toLowerCase();
  if (!word) return playlists.value;
  return playlists.value.filter((item) => item.name.toLowerCase().includes(word));
});

const unavailableCount = computed(() => songs.value.filter((song) => !song.available).length);
const unavailableFilteredSongs = computed(() => filteredSongs.value.filter((song) => !song.available));
const cloudCount = computed(() => songs.value.filter((song) => song.inCloud).length);
const cloudOfficialCount = computed(
  () => songs.value.filter((song) => song.inCloud && song.officialAvailable === true).length
);

const filteredSongs = computed(() => {
  let list = songs.value;
  if (filter.value === "unavailable") list = list.filter((song) => !song.available);
  if (filter.value === "available") list = list.filter((song) => song.available);
  if (filter.value === "cloudOfficial") {
    list = list.filter((song) => song.inCloud && song.officialAvailable === true);
  }

  const word = keyword.value.trim().toLowerCase();
  if (!word) return list;
  return list.filter(
    (song) =>
      song.name.toLowerCase().includes(word) ||
      song.artistText.toLowerCase().includes(word) ||
      song.album.toLowerCase().includes(word)
  );
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredSongs.value.length / pageSize.value)));
const startIndex = computed(() => (page.value - 1) * pageSize.value);
const pagedSongs = computed(() => filteredSongs.value.slice(startIndex.value, startIndex.value + pageSize.value));

watch([keyword, filter], () => {
  page.value = 1;
});

function onPageChange(p) {
  page.value = p;
  document.querySelector(".shell__body")?.scrollTo({ top: 0, behavior: "smooth" });
}

function onPageSizeChange(size) {
  pageSize.value = size;
  prefs.pageSize = size;
  page.value = 1;
}

function resetFilters() {
  keyword.value = "";
  filter.value = "all";
}

function isPlaying(song) {
  return player.track?.id === song.id && player.playing;
}

async function play(song) {
  if (!song.available) {
    message.warning("这首歌暂时不能听，不过仍然可以关联云盘文件");
    return;
  }
  await player.play(song);
}

function openMatch(song) {
  if (song.available) {
    message.info("这首歌已有版权，只有无版权歌曲才需要匹配云盘");
    return;
  }
  matchRef.value?.open({ mode: "song", row: song });
}

async function fetchCloudIdMap(force = false) {
  if (!force && cloudMapCache && Date.now() - cloudMapAt < 30000) {
    return cloudMapCache;
  }
  const map = new Map();
  let current = 1;
  let complete = true;
  while (current <= 3) {
    // eslint-disable-next-line no-await-in-loop
    const data = await cloudApi.getList(current, 1000);
    const list = Array.isArray(data.data) ? data.data : [];
    for (const raw of list) {
      const item = normalizeCloudFile(raw);
      if (item.songId) map.set(item.songId, item.id);
      map.set(item.id, item.id);
    }
    if (!data.hasMore || list.length < 1000) break;
    if (current === 3) complete = false;
    current += 1;
  }
  cloudMapCache = { map, complete };
  cloudMapAt = Date.now();
  return cloudMapCache;
}

async function deleteCloudCopies(targetSongs) {
  cleaningCloud.value = true;
  let failed = 0;
  const succeededIds = new Set();
  try {
    const { map: idMap } = await fetchCloudIdMap(true);
    for (const song of targetSongs) {
      const cid = idMap.get(song.id) || song.id;
      try {
        // eslint-disable-next-line no-await-in-loop
        await cloudApi.remove(cid);
        succeededIds.add(song.id);
        deletedCloudIds.add(song.id);
      } catch {
        failed += 1;
      }
    }

    if (succeededIds.size) {
      cloudMapCache = null;
      songs.value = songs.value.map((song) =>
        succeededIds.has(song.id) ? { ...song, inCloud: false, officialAvailable: null } : song
      );
      if (activeId.value) cache.set(activeId.value, songs.value);
    }

    if (failed) {
      message.warning(`${succeededIds.size} 个云盘文件已删除，${failed} 个删除失败`);
    } else {
      message.success(succeededIds.size > 1 ? `已删除 ${succeededIds.size} 个云盘文件` : "已删除云盘文件");
    }
    await reloadSongs({ noCache: true });
  } catch (error) {
    message.error(error.message || "删除云盘文件失败");
  } finally {
    cleaningCloud.value = false;
  }
}

function removeCloudFile(song) {
  dialog.warning({
    title: "删除云盘文件？",
    content: `「${song.name}」官方曲库已恢复版权，删除云盘副本不会影响歌单里的这首歌。`,
    positiveText: "删除云盘文件",
    negativeText: "再想想",
    onPositiveClick: () => deleteCloudCopies([song])
  });
}

function removeAllOfficialCloud() {
  const targets = [...filteredSongs.value];
  if (!targets.length) return;
  dialog.warning({
    title: `清理 ${targets.length} 个云盘文件？`,
    content: "这些歌曲官方曲库均已恢复版权，删除云盘副本后可释放云盘空间，不影响歌单收听。",
    positiveText: "全部删除",
    negativeText: "再想想",
    onPositiveClick: () => deleteCloudCopies(targets)
  });
}

async function loadPlaylists() {
  loading.playlists = true;
  loadError.playlists = "";
  try {
    playlists.value = await playlistApi.getList(userStore.userId);
    if (playlists.value.length) selectPlaylist(playlists.value[0]);
  } catch (error) {
    loadError.playlists = error.message;
  } finally {
    loading.playlists = false;
  }
}

async function selectPlaylist(item) {
  if (!item) return;
  activeId.value = item.id;
  keyword.value = "";
  page.value = 1;

  if (cache.has(item.id)) {
    songs.value = cache.get(item.id);
    return;
  }
  await loadSongs(item.id);
}

async function checkCloudOfficialRights(id, list, forceCloud = false) {
  const cloudIds = list.filter((song) => song.inCloud).map((song) => song.id);
  if (!cloudIds.length) return;
  try {
    const [officialMap, cloudInfo] = await Promise.all([
      songApi.getOfficialPrivileges(cloudIds),
      fetchCloudIdMap(forceCloud).catch(() => null)
    ]);
    const updated = list.map((song) => {
      if (!song.inCloud) return song;
      // 如果真实云盘列表里已经没有这首歌了，修正歌单接口残留的 cs 标记
      if (cloudInfo?.complete && !cloudInfo.map.has(song.id)) {
        return { ...song, inCloud: false, officialAvailable: null };
      }
      if (officialMap.has(song.id)) {
        return { ...song, officialAvailable: officialMap.get(song.id) };
      }
      return song;
    });
    cache.set(id, updated);
    if (activeId.value === id) songs.value = updated;
  } catch {
    // 后台校验失败不打断歌单展示
  }
}

async function loadSongs(id, options = {}) {
  loading.songs = true;
  loadError.songs = "";
  songs.value = [];
  try {
    const rawList = await playlistApi.getSongs(id, options);
    const list = rawList.map((song) =>
      deletedCloudIds.has(song.id) ? { ...song, inCloud: false, officialAvailable: null } : song
    );
    cache.set(id, list);
    if (activeId.value === id) songs.value = list;
    checkCloudOfficialRights(id, list, Boolean(options.noCache));
  } catch (error) {
    loadError.songs = error.message;
  } finally {
    loading.songs = false;
  }
}

async function reloadSongs(options = { noCache: true }) {
  if (!activeId.value) return;
  cache.delete(activeId.value);
  await loadSongs(activeId.value, options);
}

function onMatched() {
  reloadSongs();
}

function isTaskActive(songId) {
  return taskStore.items.some(
    (t) => t.songId === songId && (t.status === "queued" || t.status === "running")
  );
}

function autoMatchSingle(song) {
  if (!song || song.available) return;
  taskStore.enqueueAutoMatch(song, { open: true });
}

function autoMatchUnavailable() {
  const targets = [...unavailableFilteredSongs.value];
  if (!targets.length) return;

  dialog.warning({
    title: `将 ${targets.length} 首无版权歌曲加入任务中心？`,
    content: "任务将在后台依次通过 musicdl 搜索下载（优先 FLAC），上传到云盘并自动关联，可在右上角任务中心查看实时进度。",
    positiveText: "加入任务中心",
    negativeText: "取消",
    onPositiveClick: async () => {
      const added = await taskStore.enqueueAutoMatchBatch(targets, { open: true });
      if (added > 0) message.info(`已添加 ${added} 个后台任务`);
    }
  });
}

function onKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchRef.value?.focus();
  }
}

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  if (userStore.isLoggedIn) {
    if (!userStore.userId) await userStore.syncProfile();
    if (userStore.userId) await loadPlaylists();
    else loading.playlists = false;
  } else {
    loading.playlists = false;
  }
});

watch(
  () => userStore.isLoggedIn,
  async (loggedIn) => {
    if (loggedIn) {
      if (!userStore.userId) await userStore.syncProfile();
      if (userStore.userId) await loadPlaylists();
    } else {
      cache.clear();
      playlists.value = [];
      songs.value = [];
      activeId.value = null;
      loadError.playlists = "";
      loadError.songs = "";
    }
  }
);

watch(
  () => taskStore.completedVersion,
  () => {
    if (activeId.value) reloadSongs();
  }
);

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>

<style scoped>
.playlist-page {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.playlist-rail {
  position: sticky;
  top: 76px;
}

.rail__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.rail__state {
  padding: 24px 8px;
  text-align: center;
  font-size: 13px;
  color: var(--text-3);
}

.rail__list {
  max-height: calc(100vh - 280px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rail__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 7px 8px;
  border-radius: 8px;
  text-align: left;
  transition: background 120ms ease;
}

.rail__item:hover {
  background: var(--bg-hover);
}

.rail__item--active {
  background: var(--primary-soft);
  color: var(--primary);
}

.rail__item-text {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  font-size: 13px;
}

.rail__item-count {
  font-size: 11px;
  color: var(--text-3);
}

.playlist-main,
.playlist-stack {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.stage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.stage-head__info {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.stage-head__title {
  margin: 0;
  font-size: 18px;
}

.stage-head__sub {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--text-3);
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.toolbar__count {
  margin-left: auto;
  font-size: 13px;
  color: var(--text-3);
}

.table-state {
  padding: 40px 16px;
  text-align: center;
  color: var(--text-3);
  font-size: 13px;
}

.song-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

@media (max-width: 900px) {
  .playlist-page {
    grid-template-columns: minmax(0, 1fr);
  }

  .playlist-rail {
    position: static;
  }

  .rail__list {
    max-height: 220px;
  }

  .col-album,
  .col-time {
    display: none;
  }
}
</style>
