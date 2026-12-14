import axios from "axios";
import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { useUserStore } from "@/stores/user";
import { useMessage } from "@/utils/feedback";

export const useTaskStore = defineStore("tasks", () => {
  const items = ref([]);
  const panelOpen = ref(false);
  const completedVersion = ref(0);
  const cloudCompletedVersion = ref(0);

  let eventSource = null;
  let initialized = false;

  const activeCount = computed(
    () => items.value.filter((t) => t.status === "queued" || t.status === "running").length
  );
  const runningCount = computed(() => items.value.filter((t) => t.status === "running").length);
  const doneCount = computed(() => items.value.filter((t) => t.status === "done").length);
  const finishedCount = computed(
    () => items.value.filter((t) => t.status === "done" || t.status === "failed" || t.status === "canceled").length
  );

  function openPanel() {
    panelOpen.value = true;
  }

  function closePanel() {
    panelOpen.value = false;
  }

  function togglePanel() {
    panelOpen.value = !panelOpen.value;
  }

  function upsertTask(incoming) {
    if (!incoming?.id) return;
    const idx = items.value.findIndex((t) => t.id === incoming.id);
    const prev = idx >= 0 ? items.value[idx] : null;
    if (idx >= 0) {
      items.value[idx] = incoming;
    } else {
      items.value.unshift(incoming);
    }

    if (prev && prev.status !== "done" && incoming.status === "done") {
      cloudCompletedVersion.value += 1;
      if (incoming.type !== "upload") completedVersion.value += 1;
      const message = useMessage();
      message.success(`「${incoming.title}」已完成`);
    }
  }

  async function refresh() {
    try {
      const { data } = await axios.get("/api/tasks");
      if (Array.isArray(data?.items)) {
        items.value = data.items;
      }
    } catch {
      // ignore initial fetch error
    }
  }

  function connectEvents() {
    if (eventSource || typeof EventSource === "undefined") return;
    eventSource = new EventSource("/api/tasks/events");

    eventSource.addEventListener("snapshot", (event) => {
      try {
        const list = JSON.parse(event.data);
        if (Array.isArray(list)) items.value = list;
      } catch {
        // ignore
      }
    });

    eventSource.addEventListener("task", (event) => {
      try {
        const task = JSON.parse(event.data);
        upsertTask(task);
      } catch {
        // ignore
      }
    });
  }

  function init() {
    if (initialized) return;
    initialized = true;
    refresh();
    connectEvents();
  }

  async function enqueueAutoMatch(song, { open = false } = {}) {
    if (!song?.id) return null;
    const userStore = useUserStore();
    const message = useMessage();
    if (open) panelOpen.value = true;
    try {
      const { data } = await axios.post("/api/tasks/auto-match", {
        songs: [song],
        userId: userStore.userId,
        cookie: userStore.cookie
      });
      return data?.items?.[0] || null;
    } catch (error) {
      message.error(error.response?.data?.error || error.message || "添加任务失败");
      return null;
    }
  }

  async function enqueueAutoMatchBatch(songs, { open = true } = {}) {
    if (!songs?.length) return 0;
    const userStore = useUserStore();
    const message = useMessage();
    if (open) panelOpen.value = true;
    try {
      const { data } = await axios.post("/api/tasks/auto-match", {
        songs,
        userId: userStore.userId,
        cookie: userStore.cookie
      });
      return Number(data?.added) || 0;
    } catch (error) {
      message.error(error.response?.data?.error || error.message || "批量添加任务失败");
      return 0;
    }
  }

  async function sendFileTask(file, song = null) {
    const userStore = useUserStore();
    const headers = {
      "Content-Type": "application/octet-stream",
      "X-Task-Filename": encodeURIComponent(file.name),
      "X-Task-UserId": String(userStore.userId || ""),
      "X-Task-Cookie": encodeURIComponent(userStore.cookie || "")
    };
    if (song?.id) {
      headers["X-Task-Song"] = encodeURIComponent(
        JSON.stringify({
          id: song.id,
          name: song.name,
          artistText: song.artistText,
          cover: song.cover,
          duration: song.duration
        })
      );
    }
    const { data } = await axios.post("/api/tasks/upload", file, {
      headers,
      timeout: 0
    });
    return data?.task || null;
  }

  async function enqueueUploadBatch(files, { open = true } = {}) {
    if (!files?.length) return 0;
    const message = useMessage();
    if (open) panelOpen.value = true;
    let added = 0;
    for (const file of files) {
      if (!file) continue;
      try {
        // eslint-disable-next-line no-await-in-loop
        const task = await sendFileTask(file, null);
        if (task) added += 1;
      } catch (error) {
        message.error(`「${file.name}」提交失败：${error.response?.data?.error || error.message}`);
      }
    }
    return added;
  }

  async function enqueueUploadAndMatch(file, song, { open = true } = {}) {
    if (!file || !song?.id) return null;
    const message = useMessage();
    if (open) panelOpen.value = true;
    try {
      return await sendFileTask(file, song);
    } catch (error) {
      message.error(error.response?.data?.error || error.message || "提交上传任务失败");
      return null;
    }
  }

  async function cancelTask(id) {
    await axios.post(`/api/tasks/${encodeURIComponent(id)}/cancel`).catch(() => {});
  }

  async function cancelAll() {
    await axios.post("/api/tasks/cancel-all").catch(() => {});
  }

  async function retryTask(id) {
    const userStore = useUserStore();
    await axios
      .post(`/api/tasks/${encodeURIComponent(id)}/retry`, {
        userId: userStore.userId,
        cookie: userStore.cookie
      })
      .catch(() => {});
  }

  async function removeTask(id) {
    await axios.delete(`/api/tasks/${encodeURIComponent(id)}`).catch(() => {});
  }

  async function clearFinished() {
    await axios.post("/api/tasks/clear-finished").catch(() => {});
  }

  return {
    items,
    panelOpen,
    completedVersion,
    cloudCompletedVersion,
    activeCount,
    runningCount,
    doneCount,
    finishedCount,
    init,
    refresh,
    openPanel,
    closePanel,
    togglePanel,
    enqueueAutoMatch,
    enqueueAutoMatchBatch,
    enqueueUploadBatch,
    enqueueUploadAndMatch,
    cancelTask,
    cancelAll,
    retryTask,
    removeTask,
    clearFinished
  };
});
