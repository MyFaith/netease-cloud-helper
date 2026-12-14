import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";

import App from "./App.vue";
import router from "./router";
import { applyDocumentTheme } from "./utils/feedback";

import "./styles/base.css";

function readInitialTheme() {
  try {
    const raw = localStorage.getItem("ncm-prefs");
    if (raw && JSON.parse(raw)?.theme === "light") return "light";
  } catch {
    // 忽略存储读取异常
  }
  return "dark";
}

applyDocumentTheme(readInitialTheme());

const app = createApp(App);
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

app.use(pinia);
app.use(router);
app.mount("#app");
