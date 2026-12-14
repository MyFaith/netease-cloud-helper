<template>
  <AuthRequired
    v-if="!userStore.isLoggedIn"
    title="登录后查看你的音乐主页"
    description="展示你的听歌足迹、账号等级、云盘空间与听歌排行。"
  />

  <div v-else class="home">
    <!-- 个人音乐名片 -->
    <section class="card">
      <div class="profile">
        <div class="profile__user">
          <img v-if="userStore.avatarUrl" :src="userStore.avatarUrl" alt="" class="profile__avatar" />
          <span v-else class="profile__avatar profile__avatar--fallback">
            <PersonIcon style="width: 28px; height: 28px" />
          </span>

          <div style="min-width: 0">
            <div class="profile__badges">
              <h2 class="profile__name">{{ userStore.nickname }}</h2>
              <span class="tag tag--round tag--info">Lv.{{ levelInfo?.level ?? userStore.level }}</span>
              <span v-if="detail.vipType > 0" class="tag tag--round tag--danger">黑胶 VIP</span>
              <span v-if="detail.createDays" class="tag tag--round">
                村龄 {{ formatVillageAge(detail.createDays) }}
              </span>
            </div>
            <p class="profile__sig truncate">
              {{ detail.signature || `${greeting}，今天听点什么？` }}
            </p>
          </div>
        </div>

        <div class="profile__meters">
          <div class="meter">
            <div class="meter__head">
              <span>云盘空间</span>
              <span class="num">
                <template v-if="loading.summary">读取中…</template>
                <template v-else>{{ formatBytes(cloud.size) }} / {{ formatBytes(cloud.maxSize) }}</template>
              </span>
            </div>
            <div class="progress">
              <div class="progress__bar progress__bar--info" :style="{ width: `${cloudPercent}%` }" />
            </div>
          </div>

          <div v-if="levelInfo" class="meter">
            <div class="meter__head">
              <span>距离 Lv.{{ (levelInfo.level || 0) + 1 }}</span>
              <span class="num">
                {{ Math.round((levelInfo.progress || 0) * 100) }}%
                <template v-if="songsToNext > 0"> · 还差 {{ songsToNext }} 首</template>
              </span>
            </div>
            <div class="progress">
              <div
                class="progress__bar progress__bar--success"
                :style="{ width: `${Math.round((levelInfo.progress || 0) * 100)}%` }"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 核心数字 -->
    <section class="stats-grid">
      <div class="card card--sm">
        <div class="stat__label">累计听歌</div>
        <div class="stat__value num">
          {{ loading.summary ? "—" : detail.listenSongs }} <small>首</small>
        </div>
      </div>
      <div class="card card--sm">
        <div class="stat__label">云盘曲库</div>
        <div class="stat__value num">
          {{ loading.summary ? "—" : cloud.count }} <small>首</small>
        </div>
      </div>
      <div class="card card--sm">
        <div class="stat__label">歌单数量</div>
        <div class="stat__value num">
          {{ loading.summary ? "—" : detail.playlistCount }} <small>个</small>
        </div>
      </div>
      <div class="card card--sm">
        <div class="stat__label">关注 / 粉丝</div>
        <div class="stat__value num">
          {{ formatCount(detail.follows) }} <small>/</small> {{ formatCount(detail.followeds) }}
        </div>
      </div>
    </section>

    <!-- 听歌排行 + 最近播放 -->
    <section class="lists-grid">
      <div class="card">
        <div class="panel__head">
          <h3 class="panel__title">听歌排行</h3>
          <div class="segmented">
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': recordType === 1 }"
              @click="recordType = 1"
            >
              最近一周
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': recordType === 0 }"
              @click="recordType = 0"
            >
              所有时间
            </button>
          </div>
        </div>

        <div v-if="loading.record" class="panel__state">
          <span class="loading-row"><span class="spinner" aria-hidden="true" />正在读取听歌排行…</span>
        </div>

        <EmptyState
          v-else-if="!records.length"
          title="暂无听歌排行"
          description="如果开启了听歌排行隐私保护，这里就不会显示记录。"
        />

        <div v-else class="scroll-list">
          <button
            v-for="(item, idx) in records"
            :key="item.song.id"
            type="button"
            class="song-row"
            @click="play(item.song)"
          >
            <span class="song-row__rank num" :class="{ 'song-row__rank--top': idx < 3 }">
              {{ idx + 1 }}
            </span>
            <CoverArt :src="item.song.cover" :size="40" />
            <div class="song-row__text">
              <div class="truncate" style="font-weight: 500">{{ item.song.name }}</div>
              <div class="truncate song-row__sub">{{ item.song.artistText }}</div>
            </div>
            <span class="num song-row__meta">
              <template v-if="item.playCount">{{ item.playCount }} 次</template>
              <template v-else>热度 {{ item.score }}</template>
            </span>
          </button>
        </div>
      </div>

      <div class="card">
        <div class="panel__head">
          <h3 class="panel__title">最近播放</h3>
          <button type="button" class="btn btn--sm btn--ghost" :disabled="loading.recent" @click="loadRecent">
            <RefreshIcon style="width: 14px; height: 14px" />
            <span>刷新</span>
          </button>
        </div>

        <div v-if="loading.recent" class="panel__state">
          <span class="loading-row"><span class="spinner" aria-hidden="true" />正在读取最近播放…</span>
        </div>

        <EmptyState
          v-else-if="!recent.length"
          title="还没有最近播放记录"
          description="在网易云音乐里听几首歌，足迹就会出现在这里。"
        />

        <div v-else class="scroll-list">
          <button
            v-for="item in recent"
            :key="item.id"
            type="button"
            class="song-row"
            @click="play(item)"
          >
            <CoverArt :src="item.cover" :size="40" />
            <div class="song-row__text">
              <div class="truncate" style="font-weight: 500">{{ item.name }}</div>
              <div class="truncate song-row__sub">{{ item.artistText || "未知歌手" }}</div>
            </div>
            <PlayIcon class="icon" style="color: var(--text-3)" />
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import {
  PersonOutline as PersonIcon,
  PlayOutline as PlayIcon,
  RefreshOutline as RefreshIcon
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";
import { usePlayerStore } from "@/stores/player";
import * as userApi from "@/api/user";
import * as cloudApi from "@/api/cloud";
import * as playlistApi from "@/api/playlist";
import { formatBytes, formatCount, normalizeSong } from "@/utils/format";
import { normalizeRecentPlay } from "@/utils/models";
import AuthRequired from "@/components/common/AuthRequired.vue";
import CoverArt from "@/components/common/CoverArt.vue";
import EmptyState from "@/components/common/EmptyState.vue";

const userStore = useUserStore();
const player = usePlayerStore();

const loading = reactive({ summary: true, recent: true, record: true });
const detail = reactive({
  listenSongs: 0,
  createDays: 0,
  signature: "",
  vipType: 0,
  playlistCount: 0,
  follows: 0,
  followeds: 0
});
const cloud = reactive({ count: 0, size: 0, maxSize: 0 });
const levelInfo = ref(null);
const recent = ref([]);
const recordType = ref(1);
const records = ref([]);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return "夜深了";
  if (hour < 11) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
});

const cloudPercent = computed(() => {
  if (!cloud.maxSize) return 0;
  return Math.min(100, Math.round((cloud.size / cloud.maxSize) * 100));
});

const songsToNext = computed(() => {
  if (!levelInfo.value) return 0;
  const diff = (levelInfo.value.nextPlayCount || 0) - (levelInfo.value.nowPlayCount || 0);
  return diff > 0 ? diff : 0;
});

function formatVillageAge(days) {
  if (!days) return "0 天";
  if (days < 365) return `${days} 天`;
  const years = (days / 365).toFixed(1).replace(/\.0$/, "");
  return `${years} 年`;
}

async function loadSummary() {
  loading.summary = true;
  const [detailRes, levelRes, cloudRes, playlistRes] = await Promise.allSettled([
    userApi.getUserDetail(userStore.userId),
    userApi.getUserLevel(),
    cloudApi.getSummary(),
    playlistApi.getList(userStore.userId)
  ]);

  if (detailRes.status === "fulfilled" && detailRes.value) {
    const d = detailRes.value;
    detail.listenSongs = d.listenSongs || 0;
    detail.createDays = d.createDays || 0;
    detail.signature = d.profile?.signature || "";
    detail.vipType = d.profile?.vipType || 0;
    detail.follows = d.profile?.follows ?? userStore.follows;
    detail.followeds = d.profile?.followeds ?? userStore.followeds;
    detail.playlistCount = d.profile?.playlistCount || 0;
  }
  if (playlistRes.status === "fulfilled" && Array.isArray(playlistRes.value)) {
    detail.playlistCount = playlistRes.value.length;
  }
  if (levelRes.status === "fulfilled" && levelRes.value) {
    levelInfo.value = levelRes.value;
  }
  if (cloudRes.status === "fulfilled" && cloudRes.value) {
    cloud.count = cloudRes.value.count;
    cloud.size = cloudRes.value.size;
    cloud.maxSize = cloudRes.value.maxSize;
  }
  loading.summary = false;
}

async function loadRecent() {
  loading.recent = true;
  try {
    const body = await userApi.getRecentPlays(10);
    const list = body?.data?.list || [];
    recent.value = list.map(normalizeRecentPlay).filter((item) => item.id);
  } catch {
    recent.value = [];
  } finally {
    loading.recent = false;
  }
}

async function loadRecord() {
  if (!userStore.userId) return;
  loading.record = true;
  try {
    const body = await userApi.getUserRecord(userStore.userId, recordType.value);
    const rawList = recordType.value === 1 ? body.weekData : body.allData;
    records.value = (Array.isArray(rawList) ? rawList : [])
      .slice(0, 10)
      .map((item) => ({
        playCount: item.playCount || 0,
        score: item.score || 0,
        song: normalizeSong(item.song)
      }))
      .filter((item) => item.song?.id);
  } catch {
    records.value = [];
  } finally {
    loading.record = false;
  }
}

async function play(song) {
  await player.play(song);
}

async function bootstrap() {
  if (!userStore.isLoggedIn) return;
  if (!userStore.userId) await userStore.syncProfile();
  if (!userStore.userId) {
    loading.summary = false;
    loading.recent = false;
    loading.record = false;
    return;
  }
  await Promise.all([loadSummary(), loadRecent(), loadRecord()]);
}

watch(recordType, () => {
  if (userStore.isLoggedIn) loadRecord();
});

onMounted(bootstrap);

watch(
  () => userStore.isLoggedIn,
  (loggedIn) => {
    if (loggedIn) bootstrap();
    else {
      recent.value = [];
      records.value = [];
      levelInfo.value = null;
      cloud.count = 0;
      cloud.size = 0;
      cloud.maxSize = 0;
      detail.listenSongs = 0;
      detail.createDays = 0;
      detail.signature = "";
      detail.vipType = 0;
      detail.playlistCount = 0;
    }
  }
);
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.profile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.profile__user {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.profile__avatar {
  width: 68px;
  height: 68px;
  border-radius: 999px;
  object-fit: cover;
  flex: none;
}

.profile__avatar--fallback {
  display: grid;
  place-items: center;
  background: var(--bg-hover);
  color: var(--text-3);
}

.profile__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.profile__name {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.profile__sig {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--text-3);
}

.profile__meters {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 240px;
  flex: 0 1 320px;
}

.meter__head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--text-3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat__label {
  font-size: 12px;
  color: var(--text-3);
}

.stat__value {
  margin-top: 4px;
  font-size: 24px;
  font-weight: 600;
}

.stat__value small {
  font-size: 13px;
  font-weight: 400;
  color: var(--text-3);
}

.lists-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.panel__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.panel__state {
  padding: 40px 16px;
  text-align: center;
  color: var(--text-3);
  font-size: 13px;
}

.scroll-list {
  max-height: 440px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.song-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px;
  border-radius: 8px;
  text-align: left;
  transition: background 120ms ease;
}

.song-row:hover {
  background: var(--bg-hover);
}

.song-row__rank {
  width: 20px;
  text-align: center;
  font-weight: 600;
  color: var(--text-3);
  flex: none;
}

.song-row__rank--top {
  color: var(--primary);
}

.song-row__text {
  flex: 1;
  min-width: 0;
}

.song-row__sub {
  font-size: 12px;
  color: var(--text-3);
}

.song-row__meta {
  font-size: 12px;
  color: var(--text-3);
  white-space: nowrap;
}

@media (max-width: 900px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lists-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .profile__meters {
    width: 100%;
    flex: 1 1 100%;
  }
}
</style>
