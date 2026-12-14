import { defineStore } from "pinia";
import { getSongUrl } from "@/api/song";

let audio = null;

function getAudio() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "metadata";
  return audio;
}

export const usePlayerStore = defineStore("player", {
  state: () => ({
    track: null,
    playing: false,
    loading: false,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    notice: ""
  }),

  getters: {
    hasTrack: (state) => Boolean(state.track),
    progress: (state) => (state.duration > 0 ? state.currentTime / state.duration : 0)
  },

  actions: {
    /** 由 PlayerBar 在挂载时调用一次 */
    init() {
      const el = getAudio();
      if (el.dataset.bound) return;
      el.dataset.bound = "1";
      el.volume = this.volume;
      el.addEventListener("timeupdate", () => {
        this.currentTime = el.currentTime;
      });
      el.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(el.duration) && el.duration > 0) this.duration = el.duration;
      });
      el.addEventListener("play", () => {
        this.playing = true;
      });
      el.addEventListener("pause", () => {
        this.playing = false;
      });
      el.addEventListener("ended", () => {
        this.playing = false;
        this.currentTime = 0;
      });
      el.addEventListener("error", () => {
        this.playing = false;
        this.notice = "这首歌暂时听不了，换一首试试";
      });
    },

    /** 播放某首歌；返回是否成功，失败原因在 notice 里 */
    async play(track) {
      if (!track?.id) return false;
      this.init();
      if (this.track?.id === track.id) {
        this.toggle();
        return true;
      }

      const el = getAudio();
      this.loading = true;
      this.notice = "";
      this.track = { ...track };
      this.currentTime = 0;
      this.duration = (track.duration || 0) / 1000;

      try {
        const url = await getSongUrl(track.id);
        if (!url) {
          this.notice = "这首歌暂时听不了，换一首试试";
          this.playing = false;
          return false;
        }
        el.src = url;
        el.volume = this.volume;
        await el.play();
        this.playing = true;
        return true;
      } catch (error) {
        this.notice = error.message || "播放没有成功，稍后再试";
        this.playing = false;
        return false;
      } finally {
        this.loading = false;
      }
    },

    toggle() {
      const el = getAudio();
      if (!this.track) return;
      if (el.paused) {
        el.play().catch(() => {
          this.notice = "播放没有成功，稍后再试";
        });
      } else {
        el.pause();
      }
    },

    seek(seconds) {
      const el = getAudio();
      if (!Number.isFinite(seconds)) return;
      el.currentTime = Math.max(0, Math.min(seconds, this.duration || seconds));
      this.currentTime = el.currentTime;
    },

    seekToRatio(ratio) {
      if (!this.duration) return;
      this.seek(this.duration * Math.max(0, Math.min(1, ratio)));
    },

    setVolume(value) {
      const next = Math.max(0, Math.min(1, value));
      this.volume = next;
      getAudio().volume = next;
    },

    stop() {
      const el = getAudio();
      el.pause();
      el.removeAttribute("src");
      el.load();
      this.track = null;
      this.playing = false;
      this.currentTime = 0;
      this.duration = 0;
    }
  }
});
