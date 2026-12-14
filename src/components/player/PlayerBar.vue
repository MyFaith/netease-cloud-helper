<template>
  <div class="player-bar" role="region" aria-label="试听播放器">
    <div class="player-bar__track">
      <CoverArt :src="player.track?.cover" :size="42" />
      <div class="player-bar__meta">
        <div class="truncate" style="font-weight: 600">{{ player.track?.name }}</div>
        <div class="truncate" style="font-size: 12px; color: var(--text-3)">
          {{ player.track?.artistText || "未知歌手" }}
        </div>
      </div>
    </div>

    <div class="player-bar__center">
      <button
        type="button"
        class="play-btn"
        :disabled="player.loading"
        :aria-label="player.playing ? '暂停' : '播放'"
        @click="player.toggle()"
      >
        <PauseIcon v-if="player.playing" class="icon" />
        <PlayIcon v-else class="icon" />
      </button>

      <span class="num player-bar__time">{{ formatDuration(player.currentTime * 1000) }}</span>
      <input
        type="range"
        class="range player-bar__seek"
        min="0"
        max="100"
        step="0.5"
        :value="seekValue"
        :disabled="!player.duration"
        :style="{ '--pct': `${seekValue}%` }"
        aria-label="播放进度"
        @input="handleSeek"
      />
      <span class="num player-bar__time">{{ formatDuration(player.duration * 1000) }}</span>
    </div>

    <div class="player-bar__right">
      <div class="player-bar__volume">
        <button
          type="button"
          class="icon-btn"
          :aria-label="muted ? '取消静音' : '静音'"
          @click="toggleMute"
        >
          <VolumeMuteIcon v-if="muted" class="icon" />
          <VolumeIcon v-else class="icon" />
        </button>
        <input
          type="range"
          class="range"
          style="width: 84px; --pct: `${Math.round(player.volume * 100)}%`"
          :style="{ '--pct': `${Math.round(player.volume * 100)}%` }"
          min="0"
          max="100"
          :value="Math.round(player.volume * 100)"
          aria-label="音量"
          @input="(e) => player.setVolume(Number(e.target.value) / 100)"
        />
      </div>

      <button type="button" class="icon-btn" aria-label="关闭播放器" @click="player.stop()">
        <CloseIcon class="icon" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import {
  PlayOutline as PlayIcon,
  PauseOutline as PauseIcon,
  VolumeHighOutline as VolumeIcon,
  VolumeMuteOutline as VolumeMuteIcon,
  CloseOutline as CloseIcon
} from "@vicons/ionicons5";
import { usePlayerStore } from "@/stores/player";
import { formatDuration } from "@/utils/format";
import { useMessage } from "@/utils/feedback";
import CoverArt from "@/components/common/CoverArt.vue";

const player = usePlayerStore();
const message = useMessage();
const lastVolume = ref(0.8);

const muted = computed(() => player.volume <= 0.01);
const seekValue = computed(() => Math.round(player.progress * 1000) / 10);

function handleSeek(e) {
  player.seekToRatio(Number(e.target.value) / 100);
}

function toggleMute() {
  if (muted.value) {
    player.setVolume(lastVolume.value > 0.05 ? lastVolume.value : 0.8);
  } else {
    lastVolume.value = player.volume;
    player.setVolume(0);
  }
}

watch(
  () => player.notice,
  (text) => {
    if (text) {
      message.warning(text);
      player.notice = "";
    }
  },
  { immediate: true }
);

onMounted(() => player.init());
</script>

<style scoped>
.player-bar {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr);
  align-items: center;
  gap: 16px;
}

.player-bar__track {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.player-bar__meta {
  min-width: 0;
  flex: 1;
}

.player-bar__center {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.play-btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  background: var(--primary);
  color: #ffffff;
  flex: none;
}

.play-btn:hover:not(:disabled) {
  background: var(--primary-hover);
}

.play-btn:disabled {
  opacity: 0.5;
}

.player-bar__seek {
  flex: 1;
  min-width: 80px;
}

.player-bar__time {
  font-size: 12px;
  color: var(--text-3);
  min-width: 36px;
  text-align: center;
  flex: none;
}

.player-bar__right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.player-bar__volume {
  display: flex;
  align-items: center;
  gap: 6px;
}

.range {
  -webkit-appearance: none;
  appearance: none;
  height: 16px;
  background: transparent;
  cursor: pointer;
  background-image: linear-gradient(
    to right,
    var(--primary) 0%,
    var(--primary) var(--pct, 0%),
    var(--border-strong) var(--pct, 0%),
    var(--border-strong) 100%
  );
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 4px;
}

.range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: var(--primary);
}

@media (max-width: 820px) {
  .player-bar {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .player-bar__right,
  .player-bar__seek,
  .player-bar__time {
    display: none;
  }
}
</style>
