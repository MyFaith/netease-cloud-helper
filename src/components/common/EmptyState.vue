<template>
  <div class="empty-state">
    <span class="empty-state__icon" aria-hidden="true">
      <component :is="icon || SearchIcon" style="width: 22px; height: 22px" />
    </span>
    <p v-if="title" class="empty-state__title">{{ title }}</p>
    <p v-if="description" class="empty-state__desc">{{ description }}</p>
    <div v-if="$slots.default" class="empty-state__extra">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { SearchOutline as SearchIcon } from "@vicons/ionicons5";

defineProps({
  icon: { type: [Object, Function], default: null },
  title: { type: String, default: "" },
  description: { type: String, default: "" }
});
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 16px;
  gap: 6px;
}

.empty-state__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 999px;
  background: var(--bg-hover);
  color: var(--text-3);
  margin-bottom: 4px;
}

.empty-state__title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.empty-state__desc {
  margin: 0;
  font-size: 13px;
  color: var(--text-3);
  max-width: 360px;
}

.empty-state__extra {
  margin-top: 8px;
}
</style>
