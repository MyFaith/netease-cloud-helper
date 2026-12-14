<template>
  <div class="card auth-card">
    <div class="auth-card__icon" aria-hidden="true">
      <LockIcon style="width: 24px; height: 24px" />
    </div>
    <h2 class="auth-card__title">{{ title }}</h2>
    <p class="auth-card__desc">{{ description }}</p>
    <button type="button" class="btn btn--primary" @click="userStore.openLogin()">
      登录网易云音乐
    </button>
  </div>
</template>

<script setup>
import { LockClosedOutline as LockIcon } from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";

defineProps({
  title: { type: String, default: "请先登录账号" },
  description: { type: String, default: "登录后即可管理你的歌单和音乐云盘。" }
});

const userStore = useUserStore();
</script>

<style scoped>
.auth-card {
  max-width: 480px;
  margin: 32px auto;
  padding: 36px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.auth-card__icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  margin-bottom: 4px;
}

.auth-card__title {
  margin: 0;
  font-size: 18px;
}

.auth-card__desc {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--text-3);
}
</style>
