import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("@/views/home/HomeView.vue"),
    meta: { title: "概览", subtitle: "账号状态与最近在听" }
  },
  {
    path: "/playlist",
    name: "playlist",
    component: () => import("@/views/playlist/PlaylistView.vue"),
    meta: { title: "歌单", subtitle: "浏览歌单，把云盘文件对上号" }
  },
  {
    path: "/cloud",
    name: "cloud",
    component: () => import("@/views/cloud/CloudView.vue"),
    meta: { title: "云盘", subtitle: "管理已上传的音乐文件" }
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("@/views/home/HomeView.vue"),
    meta: { title: "概览" }
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 })
});

router.afterEach((to) => {
  const title = to.meta?.title;
  document.title = title ? `${title} · 云盘匹配` : "云盘匹配";
});

export default router;
