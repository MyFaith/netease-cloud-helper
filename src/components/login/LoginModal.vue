<template>
  <div v-if="userStore.showLogin" class="modal-backdrop" @click.self="closeModal">
    <div class="modal-card" style="max-width: 430px" role="dialog" aria-modal="true" aria-label="登录网易云音乐">
      <div class="modal-card__head">
        <div class="head">
          <div class="head__mark" aria-hidden="true">
            <MusicalNotesIcon class="icon" />
          </div>
          <div class="head__text">
            <h2 class="head__title">登录网易云音乐</h2>
            <p class="head__sub">登录后即可管理云盘与歌单</p>
          </div>
        </div>
        <button type="button" class="icon-btn" aria-label="关闭" @click="closeModal">
          <CloseIcon class="icon" />
        </button>
      </div>

      <div class="modal-card__body">
        <div v-if="showSuccess" class="success">
          <div class="success__icon" aria-hidden="true">
            <CheckmarkCircleIcon style="width: 34px; height: 34px" />
          </div>
          <p class="success__title">欢迎回来，{{ userStore.nickname }}</p>
          <p class="success__desc">正在为你打开云盘…</p>
        </div>

        <div v-else class="body">
          <div class="segmented" style="display: grid; grid-template-columns: repeat(3, 1fr)">
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': tab === 'qr' }"
              @click="tab = 'qr'"
            >
              扫码登录
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': tab === 'password' }"
              @click="tab = 'password'"
            >
              账号密码
            </button>
            <button
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': tab === 'token' }"
              @click="tab = 'token'"
            >
              粘贴登录
            </button>
          </div>

          <!-- 扫码 -->
          <section v-if="tab === 'qr'" class="pane" aria-live="polite">
            <div class="qr" :class="{ 'qr--dim': qr.expired }">
              <div v-if="qr.loading" class="qr__placeholder">正在准备二维码…</div>
              <img v-else-if="qr.image" class="qr__img" :src="qr.image" alt="登录二维码" />
              <div v-else class="qr__placeholder">
                <AlertCircleIcon style="width: 24px; height: 24px" />
                <span>二维码没加载出来</span>
              </div>

              <div v-if="qr.expired" class="qr__expired">
                <p style="margin: 0">二维码过期了</p>
                <button type="button" class="btn btn--primary btn--sm" @click="loadQr">刷新试试</button>
              </div>
            </div>

            <p class="qr__status">
              <CheckmarkCircleIcon v-if="qr.status === 802" style="width: 15px; height: 15px" />
              <ScanIcon v-else style="width: 15px; height: 15px" />
              {{ qrStatusText }}
            </p>
            <button v-if="!qr.expired && !qr.loading" type="button" class="link" @click="loadQr">
              换一张二维码
            </button>
          </section>

          <!-- 账号密码 -->
          <section v-else-if="tab === 'password'" class="pane">
            <form class="pane" @submit.prevent="submitPassword">
              <div class="field">
                <label class="label" for="login-account">手机号或邮箱</label>
                <input
                  id="login-account"
                  v-model="passwordForm.account"
                  type="text"
                  class="input"
                  placeholder="请输入手机号或邮箱"
                  autocomplete="username"
                />
              </div>

              <div class="field">
                <label class="label" for="login-password">密码</label>
                <div class="pwd-wrap">
                  <input
                    id="login-password"
                    v-model="passwordForm.password"
                    :type="showPwd ? 'text' : 'password'"
                    class="input"
                    style="padding-right: 44px"
                    placeholder="请输入密码"
                    autocomplete="current-password"
                  />
                  <button type="button" class="pwd-toggle" @click="showPwd = !showPwd">
                    {{ showPwd ? "隐藏" : "显示" }}
                  </button>
                </div>
              </div>

              <div v-if="error" class="alert alert--error">{{ error }}</div>

              <button type="submit" class="btn btn--primary" style="width: 100%; height: 38px" :disabled="submitting">
                {{ submitting ? "登录中…" : "登录" }}
              </button>
            </form>
            <p class="note">扫码不方便时，可以用账号密码登录。</p>
          </section>

          <!-- 粘贴登录 -->
          <section v-else class="pane">
            <div class="field">
              <label class="label" for="login-token">登录信息</label>
              <textarea
                id="login-token"
                v-model="tokenForm.token"
                class="textarea"
                rows="4"
                placeholder="把整段登录信息粘贴到这里"
                spellcheck="false"
              />
            </div>

            <div v-if="error" class="alert alert--error">{{ error }}</div>

            <button
              type="button"
              class="btn btn--primary"
              style="width: 100%; height: 38px"
              :disabled="submitting"
              @click="submitToken"
            >
              {{ submitting ? "登录中…" : "登录" }}
            </button>

            <details class="help">
              <summary>怎么找到这段信息？</summary>
              <ol>
                <li>在电脑浏览器里打开网易云音乐网页版并完成登录。</li>
                <li>打开浏览器的「网站数据」查看入口（一般在设置 → 隐私里）。</li>
                <li>找到 music.163.com，把整段登录信息复制过来。</li>
              </ol>
              <p class="help__warn">这段信息相当于账号密码，只在自己的设备上使用。</p>
            </details>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch, onBeforeUnmount } from "vue";
import {
  AlertCircleOutline as AlertCircleIcon,
  CheckmarkCircleOutline as CheckmarkCircleIcon,
  CloseOutline as CloseIcon,
  MusicalNotesOutline as MusicalNotesIcon,
  ScanOutline as ScanIcon
} from "@vicons/ionicons5";
import { useUserStore } from "@/stores/user";
import * as userApi from "@/api/user";
import { useMessage } from "@/utils/feedback";

const userStore = useUserStore();
const message = useMessage();

const tab = ref("qr");
const error = ref("");
const submitting = ref(false);
const showSuccess = ref(false);
const showPwd = ref(false);

const passwordForm = reactive({ account: "", password: "" });
const tokenForm = reactive({ token: "" });

const qr = reactive({
  key: "",
  image: "",
  status: 0,
  nickname: "",
  loading: false,
  expired: false
});

let pollTimer = null;

const qrStatusText = computed(() => {
  if (qr.loading) return "正在准备二维码…";
  if (!qr.image) return "二维码没有准备好，点下面重试";
  if (qr.expired) return "刷新后重新扫码";
  if (qr.status === 802) return `已扫码${qr.nickname ? `，${qr.nickname}` : ""}，请在手机上确认`;
  if (qr.status === 803) return "登录成功，正在进入…";
  return "打开网易云音乐 App，扫一扫即可登录";
});

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

async function loadQr() {
  error.value = "";
  stopPolling();
  qr.loading = true;
  qr.expired = false;
  qr.status = 0;
  qr.nickname = "";

  try {
    const key = await userApi.getQrKey();
    if (!key) throw new Error("二维码没有准备好，稍后再试");
    qr.key = key;
    qr.image = await userApi.createQrCode(key);
    pollTimer = setInterval(pollQr, 2500);
  } catch (err) {
    error.value = err.message || "二维码没有准备好，稍后再试";
  } finally {
    qr.loading = false;
  }
}

async function pollQr() {
  if (!qr.key || submitting.value) return;
  try {
    const body = await userApi.checkQrStatus(qr.key);
    qr.status = body.code;
    if (body.code === 800) {
      stopPolling();
      qr.expired = true;
    } else if (body.code === 802) {
      qr.nickname = body.nickname || "";
    } else if (body.code === 803) {
      stopPolling();
      await finishLogin(() => userStore.signInByQr(body.cookie));
    }
  } catch {
    // 偶尔一次网络抖动不影响继续轮询
  }
}

async function finishLogin(action) {
  if (submitting.value) return false;
  submitting.value = true;
  error.value = "";
  try {
    await action();
    showSuccess.value = true;
    message.success(`欢迎回来，${userStore.nickname}`);
    window.setTimeout(() => closeModal(), 900);
    return true;
  } catch (err) {
    showSuccess.value = false;
    error.value = err.message || "登录没有成功，请再试一次";
    return false;
  } finally {
    submitting.value = false;
  }
}

async function submitPassword() {
  if (submitting.value) return;
  if (!passwordForm.account.trim()) {
    error.value = "请填写手机号或邮箱";
    return;
  }
  if (!passwordForm.password) {
    error.value = "请填写密码";
    return;
  }
  const ok = await finishLogin(() =>
    userStore.signInByPassword(passwordForm.account.trim(), passwordForm.password)
  );
  if (ok) passwordForm.password = "";
}

async function submitToken() {
  if (submitting.value) return;
  if (!tokenForm.token.trim()) {
    error.value = "还没有粘贴登录信息";
    return;
  }
  await finishLogin(() => userStore.signInByCookie(tokenForm.token));
}

function closeModal() {
  userStore.closeLogin();
  stopPolling();
  qr.key = "";
  qr.image = "";
  qr.status = 0;
  qr.expired = false;
  qr.nickname = "";
  error.value = "";
  showSuccess.value = false;
  passwordForm.password = "";
  tokenForm.token = "";
}

watch(
  () => userStore.showLogin,
  (open) => {
    if (!open) {
      stopPolling();
      return;
    }
    error.value = "";
    showSuccess.value = false;
    if (tab.value === "qr" && !qr.image) loadQr();
  }
);

watch(tab, (value) => {
  error.value = "";
  if (value === "qr") {
    if (!qr.image || qr.expired) loadQr();
    else if (!pollTimer) pollTimer = setInterval(pollQr, 2500);
  } else {
    stopPolling();
  }
});

onBeforeUnmount(stopPolling);
</script>

<style scoped>
.head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.head__mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #fff;
  background: var(--primary);
}

.head__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.head__sub {
  margin: 0;
  font-size: 12px;
  color: var(--text-3);
}

.body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pane {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-size: 13px;
  font-weight: 500;
}

.pwd-wrap {
  position: relative;
}

.pwd-toggle {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: var(--text-3);
}

.textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  resize: vertical;
  outline: none;
}

.textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-soft);
}

.qr {
  position: relative;
  display: grid;
  place-items: center;
  width: fit-content;
  margin: 0 auto;
  padding: 10px;
  border-radius: 14px;
  background: #f7f7f8;
}

.qr--dim .qr__img {
  opacity: 0.25;
  filter: blur(1px);
}

.qr__img {
  width: 212px;
  height: 212px;
  border-radius: 8px;
}

.qr__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 212px;
  height: 212px;
  color: #6b7280;
  font-size: 13px;
}

.qr__expired {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border-radius: 14px;
  background: rgba(10, 10, 13, 0.55);
  color: #fff;
  font-size: 13px;
}

.qr__status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 0;
  font-size: 13px;
  color: var(--text-2);
  text-align: center;
}

.link {
  align-self: center;
  font-size: 13px;
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.note {
  font-size: 12px;
  color: var(--text-3);
  text-align: center;
  margin: 0;
}

.help {
  border-top: 1px solid var(--border-color);
  padding-top: 12px;
  font-size: 12px;
  color: var(--text-2);
}

.help summary {
  cursor: pointer;
}

.help ol {
  margin: 8px 0 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.help__warn {
  margin: 8px 0 0;
  color: var(--warning);
}

.success {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 0 24px;
}

.success__icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 999px;
  color: var(--success);
  background: var(--success-soft);
}

.success__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.success__desc {
  margin: 0;
  font-size: 13px;
  color: var(--text-3);
}
</style>
