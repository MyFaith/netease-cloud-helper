<template>
  <Transition name="panel">
    <div v-if="taskStore.panelOpen" class="task-backdrop" @click.self="taskStore.closePanel()">
      <aside class="task-panel" role="dialog" aria-modal="true" aria-label="任务中心">
        <header class="task-head">
          <div class="task-head__title-group">
            <h2 class="task-head__title">任务中心</h2>
            <span v-if="taskStore.activeCount" class="task-head__pill num">
              {{ taskStore.activeCount }} 进行中
            </span>
          </div>

          <div class="task-head__actions">
            <button
              v-if="taskStore.activeCount"
              type="button"
              class="head-action head-action--danger"
              @click="taskStore.cancelAll()"
            >
              全部停止
            </button>
            <button
              v-if="taskStore.finishedCount"
              type="button"
              class="head-action"
              @click="taskStore.clearFinished()"
            >
              清空已结束
            </button>
            <button type="button" class="icon-btn" aria-label="关闭任务中心" @click="taskStore.closePanel()">
              <CloseIcon class="icon" />
            </button>
          </div>
        </header>

        <div class="task-body">
          <div v-if="!sortedTasks.length" class="task-empty">
            <div class="task-empty__icon">
              <CloudDownloadIcon style="width: 24px; height: 24px" />
            </div>
            <p class="task-empty__title">暂无后台任务</p>
            <p class="task-empty__desc">在「无版权」列表点击自动下载并关联，任务会在这里实时同步进度。</p>
          </div>

          <ul v-else class="task-list">
            <li
              v-for="task in sortedTasks"
              :key="task.id"
              class="task-row"
              :class="`task-row--${task.status}`"
            >
              <div class="task-row__cover">
                <CoverArt :src="task.cover" :size="42" radius="8px" />
                <span v-if="task.status === 'running'" class="task-row__cover-mask" aria-hidden="true">
                  <span class="spinner" style="width: 14px; height: 14px; border-width: 2px" />
                </span>
              </div>

              <div class="task-row__main">
                <div class="task-row__top">
                  <span class="task-row__title truncate">{{ task.title }}</span>
                  <span v-if="task.ext" class="ext-pill">{{ task.ext.toUpperCase() }}</span>
                </div>

                <p class="task-row__sub truncate">
                  <template v-if="task.artist">{{ task.artist }} · </template>
                  <span :class="{ 'text-danger': task.status === 'failed', 'text-success': task.status === 'done' }">
                    {{ task.stageText }}
                  </span>
                </p>

                <div v-if="task.status === 'running'" class="task-row__bar">
                  <div class="task-row__bar-fill" :style="{ width: `${Math.max(4, task.progress)}%` }" />
                </div>
              </div>

              <div class="task-row__right">
                <span v-if="task.status === 'running'" class="task-row__pct num">{{ task.progress }}%</span>
                <span v-else-if="task.status === 'queued'" class="task-row__state">排队中</span>
                <span v-else-if="task.status === 'done'" class="task-row__state task-row__state--done">完成</span>
                <span v-else-if="task.status === 'failed'" class="task-row__state task-row__state--fail">失败</span>
                <span v-else class="task-row__state">已取消</span>

                <button
                  v-if="task.status === 'running' || task.status === 'queued'"
                  type="button"
                  class="row-action"
                  title="取消"
                  @click="taskStore.cancelTask(task.id)"
                >
                  <CloseIcon style="width: 14px; height: 14px" />
                </button>
                <button
                  v-else-if="task.status === 'failed' || task.status === 'canceled'"
                  type="button"
                  class="row-action"
                  title="重试"
                  @click="taskStore.retryTask(task.id)"
                >
                  <RefreshIcon style="width: 14px; height: 14px" />
                </button>
                <button
                  v-else
                  type="button"
                  class="row-action"
                  title="移除"
                  @click="taskStore.removeTask(task.id)"
                >
                  <CloseIcon style="width: 14px; height: 14px" />
                </button>
              </div>
            </li>
          </ul>
        </div>

        <footer v-if="sortedTasks.length" class="task-foot">
          <span>关闭面板不影响后台继续执行</span>
          <span class="num">共 {{ sortedTasks.length }} 项</span>
        </footer>
      </aside>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from "vue";
import {
  CloseOutline as CloseIcon,
  CloudDownloadOutline as CloudDownloadIcon,
  RefreshOutline as RefreshIcon
} from "@vicons/ionicons5";
import { useTaskStore } from "@/stores/tasks";
import CoverArt from "@/components/common/CoverArt.vue";

const taskStore = useTaskStore();

const STATUS_ORDER = {
  running: 0,
  queued: 1,
  failed: 2,
  canceled: 3,
  done: 4
};

const sortedTasks = computed(() =>
  [...taskStore.items].sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9))
);
</script>

<style scoped>
.task-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: flex-end;
  padding: 12px;
}

.task-panel {
  width: min(420px, 100%);
  height: 100%;
  background: var(--bg-elevated);
  color: var(--text-1);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.task-head {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.task-head__title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.task-head__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.task-head__pill {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
}

.task-head__actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.head-action {
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-2);
  background: var(--bg-hover);
  transition: background 140ms ease, color 140ms ease;
}

.head-action:hover {
  background: var(--bg-active);
  color: var(--text-1);
}

.head-action--danger {
  color: var(--danger);
}

.head-action--danger:hover {
  background: var(--primary-soft);
  color: var(--danger);
}

.task-body {
  flex: 1;
  overflow-y: auto;
  padding: 6px 10px;
}

.task-empty {
  height: 100%;
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
}

.task-empty__icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--bg-hover);
  color: var(--text-3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-empty__title {
  margin: 14px 0 6px;
  font-size: 14px;
  font-weight: 600;
}

.task-empty__desc {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-3);
  max-width: 250px;
  line-height: 1.5;
}

.task-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.task-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  border-radius: 10px;
  transition: background 140ms ease;
}

.task-row:hover {
  background: var(--bg-hover);
}

.task-row--running {
  background: var(--bg-hover);
}

.task-row--done {
  opacity: 0.72;
}

.task-row__cover {
  position: relative;
  flex-shrink: 0;
}

.task-row__cover-mask {
  position: absolute;
  inset: 0;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.task-row__main {
  flex: 1;
  min-width: 0;
}

.task-row__top {
  display: flex;
  align-items: center;
  gap: 6px;
}

.task-row__title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-1);
}

.ext-pill {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--primary-soft);
  color: var(--primary);
}

.task-row__sub {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--text-3);
}

.text-danger {
  color: var(--danger);
}

.text-success {
  color: var(--success);
}

.task-row__bar {
  margin-top: 7px;
  height: 3px;
  border-radius: 999px;
  background: var(--bg-active);
  overflow: hidden;
}

.task-row__bar-fill {
  position: relative;
  height: 100%;
  border-radius: 999px;
  background: var(--primary);
  overflow: hidden;
  transition: width 260ms ease;
}

.task-row__bar-fill::after {
  content: "";
  position: absolute;
  inset: 0;
  width: 55%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 100%
  );
  transform: translateX(-120%);
  animation: bar-sweep 1.35s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes bar-sweep {
  0% {
    transform: translateX(-120%);
  }
  100% {
    transform: translateX(260%);
  }
}

.task-row__right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.task-row__pct {
  font-size: 12px;
  font-weight: 600;
  color: var(--primary);
  min-width: 32px;
  text-align: right;
}

.task-row__state {
  font-size: 11.5px;
  color: var(--text-3);
}

.task-row__state--done {
  color: var(--success);
}

.task-row__state--fail {
  color: var(--danger);
}

.row-action {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-3);
  transition: background 120ms ease, color 120ms ease;
}

.row-action:hover {
  background: var(--bg-active);
  color: var(--text-1);
}

.task-foot {
  padding: 10px 16px;
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-3);
}

.panel-enter-active,
.panel-leave-active {
  transition: opacity 180ms ease;
}

.panel-enter-active .task-panel,
.panel-leave-active .task-panel {
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
}

.panel-enter-from .task-panel,
.panel-leave-to .task-panel {
  transform: translateX(calc(100% + 16px));
}

@media (max-width: 640px) {
  .task-backdrop {
    padding: 0;
  }

  .task-panel {
    width: 100%;
    border-radius: 0;
    border-left: none;
  }
}
</style>
