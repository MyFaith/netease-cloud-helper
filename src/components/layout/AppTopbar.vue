<template>
  <div class="topbar">
    <div class="topbar__left">
      <router-link to="/" class="brand">
        <span class="brand__mark" aria-hidden="true">
          <MusicNoteIcon class="icon" />
        </span>
        <span class="brand__name">云盘助手</span>
      </router-link>

      <nav class="nav" aria-label="主导航">
        <router-link
          v-for="item in navOptions"
          :key="item.key"
          :to="item.key"
          class="nav__item"
          :class="{ 'nav__item--active': activePath === item.key }"
        >
          <component :is="item.icon" class="icon" />
          <span>{{ item.label }}</span>
        </router-link>
      </nav>
    </div>

    <div class="topbar__right">
      <button
        type="button"
        class="task-trigger"
        :class="{ 'task-trigger--active': taskStore.activeCount > 0 }"
        title="打开任务中心"
        @click="taskStore.togglePanel()"
      >
        <span v-if="taskStore.activeCount" class="task-pulse" aria-hidden="true" />
        <CloudDownloadIcon v-else class="icon" />
        <span class="task-trigger__label">任务中心</span>
        <span v-if="taskStore.activeCount" class="task-badge num">{{ taskStore.activeCount }}</span>
      </button>

      <button
        type="button"
        class="icon-btn"
        :aria-label="prefs.isLight ? '切换到深色模式' : '切换到浅色模式'"
        :title="prefs.isLight ? '切换到深色模式' : '切换到浅色模式'"
        @click="prefs.toggleTheme()"
      >
        <MoonIcon v-if="prefs.isLight" class="icon" />
        <SunnyIcon v-else class="icon" />
      </button>

      <button
        v-if="!userStore.isLoggedIn"
        type="button"
        class="btn btn--primary btn--sm"
        @click="userStore.openLogin()"
      >
        登录账号
      </button>

      <div v-else ref="menuRef" class="user-menu">
        <button
          type="button"
          class="user-btn"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <img
            v-if="userStore.avatarUrl"
            :src="userStore.avatarUrl"
            alt=""
            class="user-btn__avatar"
          />
          <span v-else class="user-btn__avatar user-btn__avatar--fallback">
            <PersonIcon class="icon" />
          </span>
          <span class="user-btn__name">{{ userStore.nickname }}</span>
          <ChevronDownIcon class="icon" style="width: 14px; height: 14px" />
        </button>

        <div v-if="menuOpen" class="dropdown">
          <button type="button" class="dropdown__item" @click="handleUserAction('sync')">
            <SyncIcon class="icon" />
            <span>重新获取资料</span>
          </button>
          <div class="dropdown__divider" />
          <button type="button" class="dropdown__item dropdown__item--danger" @click="handleUserAction('logout')">
            <LogOutIcon class="icon" />
            <span>退出登录</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import {
  MusicalNote as MusicNoteIcon,
  HomeOutline as HomeIcon,
  MusicalNotesOutline as PlaylistIcon,
  CloudOutline as CloudIcon,
  CloudDownloadOutline as CloudDownloadIcon,
  SunnyOutline as SunnyIcon,
  MoonOutline as MoonIcon,
  PersonOutline as PersonIcon,
  ChevronDownOutline as ChevronDownIcon,
  SyncOutline as SyncIcon,
  LogOutOutline as LogOutIcon
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";
import { usePrefsStore } from "@/stores/prefs";
import { useTaskStore } from "@/stores/tasks";
import { useDialog, useMessage } from "@/utils/feedback";

const route = useRoute();
const userStore = useUserStore();
const prefs = usePrefsStore();
const taskStore = useTaskStore();
const dialog = useDialog();
const message = useMessage();

const menuOpen = ref(false);
const menuRef = ref(null);

const activePath = computed(() => {
  if (route.path.startsWith("/playlist")) return "/playlist";
  if (route.path.startsWith("/cloud")) return "/cloud";
  return "/";
});

const navOptions = [
  { label: "概览", key: "/", icon: HomeIcon },
  { label: "歌单", key: "/playlist", icon: PlaylistIcon },
  { label: "云盘", key: "/cloud", icon: CloudIcon }
];

async function handleUserAction(key) {
  menuOpen.value = false;
  if (key === "sync") {
    const profile = await userStore.syncProfile({ force: true });
    if (profile) message.success("资料已经是最新的了");
    else message.warning("没拿到最新资料，稍后再试试");
  }

  if (key === "logout") {
    dialog.warning({
      title: "要退出登录吗？",
      content: "退出后就看不到云盘和歌单了，重新登录即可恢复。",
      positiveText: "退出登录",
      negativeText: "再想想",
      onPositiveClick: () => {
        userStore.signOut();
        message.success("已退出登录");
      }
    });
  }
}

function onDocClick(e) {
  if (menuOpen.value && menuRef.value && !menuRef.value.contains(e.target)) {
    menuOpen.value = false;
  }
}

onMounted(() => document.addEventListener("click", onDocClick));
onBeforeUnmount(() => document.removeEventListener("click", onDocClick));
</script>

<style scoped>
.topbar {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar__left {
  display: flex;
  align-items: center;
  gap: 20px;
  min-width: 0;
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.brand__mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: var(--primary);
  color: #ffffff;
}

.brand__name {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}

.nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--text-2);
  transition: background 140ms ease, color 140ms ease;
}

.nav__item:hover {
  background: var(--bg-hover);
  color: var(--text-1);
}

.nav__item--active {
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 500;
}

.user-menu {
  position: relative;
}

.user-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 8px 0 4px;
  border-radius: 999px;
  color: var(--text-1);
  transition: background 140ms ease;
}

.user-btn:hover {
  background: var(--bg-hover);
}

.user-btn__avatar {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  object-fit: cover;
}

.user-btn__avatar--fallback {
  display: grid;
  place-items: center;
  background: var(--bg-hover);
}

.user-btn__name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}

.dropdown {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 164px;
  padding: 6px;
  border-radius: 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-lg);
  z-index: 200;
}

.dropdown__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-1);
  text-align: left;
}

.dropdown__item:hover {
  background: var(--bg-hover);
}

.dropdown__item--danger {
  color: var(--danger);
}

.dropdown__divider {
  height: 1px;
  margin: 4px 0;
  background: var(--border-color);
}

.task-trigger {
  height: 32px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-2);
  background: transparent;
  border: 1px solid transparent;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
}

.task-trigger:hover {
  background: var(--bg-hover);
  color: var(--text-1);
}

.task-trigger--active {
  background: var(--bg-hover);
  border-color: var(--border-color);
  color: var(--text-1);
}

.task-pulse {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--primary);
  box-shadow: 0 0 0 0 rgba(236, 65, 65, 0.5);
  animation: task-pulse 1.6s infinite;
  flex-shrink: 0;
}

@keyframes task-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(236, 65, 65, 0.45);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(236, 65, 65, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(236, 65, 65, 0);
  }
}

.task-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 11px;
  font-weight: 600;
}

@media (max-width: 640px) {
  .brand__name,
  .user-btn__name,
  .task-trigger__label {
    display: none;
  }

  .nav__item {
    padding: 0 8px;
    font-size: 13px;
  }
}
</style>
