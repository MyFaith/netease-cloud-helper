<template>
  <img
    v-if="src && !failed"
    :src="src"
    :alt="alt"
    class="cover-art"
    :style="boxStyle"
    loading="lazy"
    @error="failed = true"
  />
  <span v-else class="cover-art cover-art--fallback" :style="boxStyle" aria-hidden="true">
    <MusicNoteIcon :style="{ width: `${Math.round(size * 0.44)}px`, height: `${Math.round(size * 0.44)}px` }" />
  </span>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { MusicalNote as MusicNoteIcon } from "@vicons/ionicons5";

const props = defineProps({
  src: { type: String, default: "" },
  alt: { type: String, default: "" },
  size: { type: Number, default: 44 },
  radius: { type: String, default: "6px" }
});

const failed = ref(false);
watch(
  () => props.src,
  () => {
    failed.value = false;
  }
);

const boxStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  borderRadius: props.radius
}));
</script>

<style scoped>
.cover-art {
  display: block;
  flex: none;
  object-fit: cover;
  background: var(--bg-hover);
}

.cover-art--fallback {
  display: grid;
  place-items: center;
  color: var(--text-3);
}
</style>
