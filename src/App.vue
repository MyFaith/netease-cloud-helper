<template>
  <AppShell />

  <TransitionGroup name="toast" tag="div" class="toast-host" aria-live="polite">
    <div v-for="item in toastState.items" :key="item.id" class="toast" :class="`toast--${item.type}`">
      <component :is="toastIcon(item.type)" class="toast__icon" />
      <span>{{ item.content }}</span>
    </div>
  </TransitionGroup>

  <Transition name="dialog">
    <div
      v-if="dialogState.current"
      class="modal-backdrop"
      style="z-index: 1200"
      @click.self="dialogState.current = null"
    >
      <div class="modal-card confirm-card" style="max-width: 420px" role="dialog" aria-modal="true">
        <div class="modal-card__head">
          <strong style="font-size: 16px">{{ dialogState.current.title }}</strong>
        </div>
        <div class="modal-card__body" style="color: var(--text-2)">
          {{ dialogState.current.content }}
        </div>
        <div class="modal-card__foot" style="display: flex; justify-content: flex-end; gap: 8px">
          <button type="button" class="btn" @click="dialogState.current = null">
            {{ dialogState.current.negativeText }}
          </button>
          <button type="button" class="btn btn--primary" @click="confirmDialog">
            {{ dialogState.current.positiveText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { watch } from "vue";
import {
  AlertCircleOutline as ErrorIcon,
  CheckmarkCircleOutline as SuccessIcon,
  InformationCircleOutline as InfoIcon,
  WarningOutline as WarningIcon
} from "@vicons/ionicons5";
import { applyDocumentTheme, dialogState, toastState } from "@/utils/feedback";
import { usePrefsStore } from "@/stores/prefs";
import AppShell from "@/components/layout/AppShell.vue";

const prefs = usePrefsStore();

watch(
  () => prefs.theme,
  (mode) => applyDocumentTheme(mode),
  { immediate: true }
);

function toastIcon(type) {
  if (type === "success") return SuccessIcon;
  if (type === "warning") return WarningIcon;
  if (type === "error") return ErrorIcon;
  return InfoIcon;
}

function confirmDialog() {
  const fn = dialogState.current?.onPositiveClick;
  dialogState.current = null;
  fn?.();
}
</script>

<style scoped>
.toast-host {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1500;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}

.toast {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 12px;
  background: var(--bg-glass);
  backdrop-filter: blur(22px) saturate(180%);
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-lg);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-1);
}

.toast__icon {
  width: 17px;
  height: 17px;
  flex: none;
}

.toast--success .toast__icon {
  color: var(--success);
}

.toast--warning .toast__icon {
  color: var(--warning);
}

.toast--error .toast__icon {
  color: var(--danger);
}

.toast--info .toast__icon {
  color: var(--info);
}

/* 非线性弹性动画：消息提示 */
.toast-enter-active {
  transition: opacity 260ms ease, transform 360ms cubic-bezier(0.22, 1.28, 0.36, 1);
}

.toast-leave-active {
  transition: opacity 200ms ease, transform 220ms cubic-bezier(0.4, 0, 1, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-16px) scale(0.9);
}

.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.94);
}

/* 非线性弹性动画：确认提示框 */
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 220ms ease;
}

.dialog-enter-active .confirm-card {
  transition: opacity 220ms ease, transform 340ms cubic-bezier(0.22, 1.28, 0.36, 1);
}

.dialog-leave-active .confirm-card {
  transition: opacity 180ms ease, transform 200ms cubic-bezier(0.4, 0, 1, 1);
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-from .confirm-card {
  opacity: 0;
  transform: scale(0.9) translateY(10px);
}

.dialog-leave-to .confirm-card {
  opacity: 0;
  transform: scale(0.95) translateY(6px);
}
</style>
