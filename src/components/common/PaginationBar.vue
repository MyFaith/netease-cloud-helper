<template>
  <div class="pager">
    <select
      v-if="showSizePicker"
      :value="pageSize"
      class="pager__select"
      aria-label="每页条数"
      @change="onSizeChange"
    >
      <option v-for="size in pageSizes" :key="size" :value="size">{{ size }} 条/页</option>
    </select>

    <div class="pager__pages">
      <button
        type="button"
        class="btn btn--sm"
        :disabled="page <= 1"
        @click="emit('update:page', page - 1)"
      >
        上一页
      </button>
      <span class="pager__info num">{{ page }} / {{ pageCount }}</span>
      <button
        type="button"
        class="btn btn--sm"
        :disabled="page >= pageCount"
        @click="emit('update:page', page + 1)"
      >
        下一页
      </button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  page: { type: Number, required: true },
  pageCount: { type: Number, required: true },
  pageSize: { type: Number, default: 100 },
  pageSizes: { type: Array, default: () => [50, 100, 200, 500] },
  showSizePicker: { type: Boolean, default: false }
});

const emit = defineEmits(["update:page", "update:pageSize"]);

function onSizeChange(e) {
  emit("update:pageSize", Number(e.target.value));
}
</script>

<style scoped>
.pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.pager__select {
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  font-size: 12px;
}

.pager__pages {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pager__info {
  font-size: 12px;
  color: var(--text-3);
  min-width: 56px;
  text-align: center;
}
</style>
