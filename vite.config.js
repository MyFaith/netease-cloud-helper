import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { handleMusicdlRequest } from "./scripts/musicdl-bridge.mjs";
import { handleTaskRequest } from "./scripts/task-manager.mjs";

function musicdlDevPlugin() {
  return {
    name: "musicdl-dev-bridge",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          if (await handleTaskRequest(req, res, { neteaseApiBase: API_TARGET })) return;
          if (await handleMusicdlRequest(req, res)) return;
        } catch (err) {
          return next(err);
        }
        next();
      });
    }
  };
}

// 后端接口默认在本机 3000 端口（NeteaseCloudMusicApi），可用环境变量覆盖
const API_TARGET = process.env.VITE_API_TARGET || "http://localhost:3000";

export default defineConfig({
  plugins: [vue(), musicdlDevPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    proxy: {
      "/api/netease": {
        target: API_TARGET,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/netease/, "")
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["vue", "vue-router", "pinia", "pinia-plugin-persistedstate", "dayjs"],
          icons: ["@vicons/ionicons5"]
        }
      }
    }
  }
});
