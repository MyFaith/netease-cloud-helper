import { reactive } from "vue";

export const toastState = reactive({
  items: []
});

export const dialogState = reactive({
  current: null
});

let nextId = 1;

function pushToast(type, content) {
  const id = nextId++;
  toastState.items.push({ id, type, content: String(content || "") });
  if (toastState.items.length > 3) toastState.items.shift();
  window.setTimeout(() => {
    const idx = toastState.items.findIndex((t) => t.id === id);
    if (idx >= 0) toastState.items.splice(idx, 1);
  }, 2600);
}

export function useMessage() {
  return {
    success: (text) => pushToast("success", text),
    warning: (text) => pushToast("warning", text),
    error: (text) => pushToast("error", text),
    info: (text) => pushToast("info", text)
  };
}

export function useDialog() {
  return {
    warning(options) {
      dialogState.current = {
        title: options.title || "确认操作",
        content: options.content || "",
        positiveText: options.positiveText || "确定",
        negativeText: options.negativeText || "取消",
        onPositiveClick: options.onPositiveClick
      };
    }
  };
}

export function applyDocumentTheme(mode = "dark") {
  if (typeof document === "undefined") return;
  const normalized = mode === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = normalized;
  document.documentElement.style.colorScheme = normalized;

  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaScheme) metaScheme.setAttribute("content", normalized);

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) metaThemeColor.setAttribute("content", normalized === "light" ? "#f5f6f8" : "#0f1014");
}
