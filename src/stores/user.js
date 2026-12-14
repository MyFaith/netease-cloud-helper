import { defineStore } from "pinia";
import * as userApi from "@/api/user";
import { ApiError } from "@/utils/http";

const BROKEN_COOKIE = "这段登录信息似乎不完整，请重新复制一次";

export const useUserStore = defineStore("user", {
  state: () => ({
    cookie: "",
    account: null,
    profile: null,
    // 登录弹窗
    showLogin: false,
    // 资料同步状态
    syncing: false,
    syncedAt: 0
  }),

  getters: {
    isLoggedIn: (state) => Boolean(state.cookie),
    userId: (state) => state.account?.id ?? state.profile?.userId ?? null,
    nickname: (state) => state.profile?.nickname || "听歌的朋友",
    avatarUrl: (state) => state.profile?.avatarUrl || "",
    level: (state) => state.account?.level ?? state.profile?.level ?? 0,
    follows: (state) => state.profile?.follows ?? 0,
    followeds: (state) => state.profile?.followeds ?? 0
  },

  actions: {
    openLogin() {
      this.showLogin = true;
    },

    closeLogin() {
      this.showLogin = false;
    },

    applySession(cookie, account, profile) {
      this.cookie = cookie || this.cookie;
      this.account = account || this.account;
      this.profile = profile || this.profile;
      this.syncedAt = Date.now();
    },

    async signInByCookie(cookie) {
      const value = String(cookie || "").trim();
      if (!value) throw new ApiError(BROKEN_COOKIE);
      // 换登录信息失败时，别把原来还能用的登录状态弄丢了
      const previous = this.cookie;
      this.cookie = value;
      try {
        const body = await userApi.loginByCookie(value);
        if (!body?.account?.id) throw new ApiError(BROKEN_COOKIE);
        this.applySession(value, body.account, body.profile);
        return body;
      } catch (error) {
        this.cookie = previous;
        throw error;
      }
    },

    async signInByPassword(account, password) {
      const id = String(account || "").trim();
      if (!id || !password) throw new ApiError("账号和密码都要填一下");
      const isPhone = /^1\d{10}$/.test(id);
      const body = isPhone
        ? await userApi.loginByPhone(id, password)
        : await userApi.loginByEmail(id, password);

      const cookie = body?.cookie || "";
      if (!cookie) throw new ApiError("这次没有拿到登录状态，再试一次就好");

      this.cookie = cookie;
      try {
        const info = await userApi.getAccount();
        this.applySession(cookie, info.account, info.profile);
      } catch (error) {
        // 已经登录成功但资料没取到，不阻断流程
        this.account = { id: body.account?.id ?? body.profile?.userId, nickname: body.profile?.nickname };
        this.profile = body.profile || null;
      }
      return body;
    },

    async signInByQr(cookie) {
      if (!cookie) throw new ApiError("扫码成功了，但登录状态没拿到，再扫一次");
      this.cookie = cookie;
      try {
        const info = await userApi.getAccount();
        this.applySession(cookie, info.account, info.profile);
        return info;
      } catch (error) {
        this.cookie = "";
        throw error;
      }
    },

    /** 启动时校验一次登录状态，失效就清掉，避免页面一直报错 */
    async syncProfile({ force = false } = {}) {
      if (!this.cookie) return null;
      if (this.syncing) return null;
      if (!force && this.profile && Date.now() - this.syncedAt < 5 * 60 * 1000) {
        return this.profile;
      }
      this.syncing = true;
      try {
        const info = await userApi.getAccount();
        if (!info?.account?.id) {
          this.signOut();
          return null;
        }
        this.applySession(this.cookie, info.account, info.profile);
        return info.profile;
      } catch (error) {
        if ([301, 401, 403, -447].includes(error.code)) this.signOut();
        return null;
      } finally {
        this.syncing = false;
      }
    },

    signOut() {
      this.cookie = "";
      this.account = null;
      this.profile = null;
      this.syncedAt = 0;
      this.showLogin = false;
    }
  },

  persist: {
    key: "ncm-user",
    paths: ["cookie", "account", "profile", "syncedAt"]
  }
});
