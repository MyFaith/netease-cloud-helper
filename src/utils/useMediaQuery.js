import { onBeforeUnmount, onMounted, ref } from "vue";

/** 响应式媒体查询，替代散落各处的 window.matchMedia */
export function useMediaQuery(query) {
  const matches = ref(false);
  let mql = null;
  const update = (event) => {
    matches.value = event.matches;
  };

  onMounted(() => {
    mql = window.matchMedia(query);
    matches.value = mql.matches;
    mql.addEventListener("change", update);
  });

  onBeforeUnmount(() => {
    mql?.removeEventListener("change", update);
  });

  return matches;
}
