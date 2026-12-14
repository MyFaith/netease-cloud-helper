import { defineStore } from "pinia";

/** 轻量的界面偏好，跨会话记住 */
export const usePrefsStore = defineStore("prefs", {
  state: () => ({
    theme: "dark",
    sidebarCollapsed: false,
    pageSize: 100,
    cloudPageSize: 100
  }),

  getters: {
    isLight: (state) => state.theme === "light"
  },

  actions: {
    toggleTheme() {
      this.theme = this.theme === "light" ? "dark" : "light";
    },
    setTheme(mode) {
      this.theme = mode === "light" ? "light" : "dark";
    },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    }
  },

  persist: {
    key: "ncm-prefs",
    paths: ["theme", "sidebarCollapsed", "pageSize", "cloudPageSize"]
  }
});
