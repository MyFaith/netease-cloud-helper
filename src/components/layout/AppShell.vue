<template>
  <div class="shell">
    <header class="shell__header">
      <AppTopbar />
    </header>

    <main class="shell__body">
      <div class="shell__inner" :class="{ 'shell__inner--with-player': player.hasTrack }">
        <RouterView />
      </div>
    </main>

    <footer v-if="player.hasTrack" class="shell__footer">
      <PlayerBar />
    </footer>

    <LoginModal />
    <TaskCenterPanel />
  </div>
</template>

<script setup>
import { onMounted, watch } from "vue";
import { useUserStore } from "@/stores/user";
import { usePlayerStore } from "@/stores/player";
import { useTaskStore } from "@/stores/tasks";
import AppTopbar from "@/components/layout/AppTopbar.vue";
import PlayerBar from "@/components/player/PlayerBar.vue";
import LoginModal from "@/components/login/LoginModal.vue";
import TaskCenterPanel from "@/components/tasks/TaskCenterPanel.vue";

const userStore = useUserStore();
const player = usePlayerStore();
const taskStore = useTaskStore();

onMounted(() => {
  userStore.syncProfile();
  taskStore.init();
});

watch(
  () => userStore.cookie,
  (next) => {
    if (!next) player.stop();
  }
);
</script>

<style scoped>
.shell {
  position: relative;
  height: 100vh;
  height: 100dvh;
}

.shell__header,
.shell__footer {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 100;
  background: var(--bg-glass);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
}

.shell__header {
  top: 0;
  height: 56px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
}

.shell__footer {
  bottom: 0;
  padding: 10px 24px calc(10px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--border-color);
  box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.14);
}

.shell__body {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}

.shell__inner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 76px 24px 32px;
}

.shell__inner--with-player {
  padding-bottom: 96px;
}

@media (max-width: 768px) {
  .shell__header {
    padding: 0 12px;
  }

  .shell__inner {
    padding: 72px 12px 24px;
  }

  .shell__inner--with-player {
    padding-bottom: 88px;
  }

  .shell__footer {
    padding: 8px 12px calc(8px + env(safe-area-inset-bottom));
  }
}
</style>
