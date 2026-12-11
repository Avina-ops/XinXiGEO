<template>
  <article class="round-card">
    <header class="round-header">
      <div class="round-title">
        <strong>第 {{ index }} 轮监测</strong>
        <span>{{ round.time }}</span>
      </div>
      <span
        class="round-status"
        :class="statusClass"
      >
        {{ statusText }}
      </span>
    </header>
    <div class="round-meta">
      <p class="round-question">监测问题：{{ round.question }}</p>
      <div class="round-platforms">
        <span class="platforms-label">监测平台：</span>
        <span
          v-for="name in platforms"
          :key="name"
          class="platform-chip"
          :style="{ '--platform-color': platformColor(name) }"
        >
          <span class="platform-chip__dot"></span>
          {{ name }}
        </span>
        <span class="platforms-note">
          每平台采样 {{ round.sampleTotal }} 次
        </span>
      </div>
    </div>

    <div class="round-body">
      <div
        v-if="round.pending"
        class="pending"
      >
        开始日期未到，本轮监测待开始。
      </div>
      <div
        v-else-if="round.status === 'monitoring'"
        class="monitoring"
        role="status"
      >
        <span
          class="spinner"
          aria-hidden="true"
        >
        </span>
        <span>新熙GEO 正在监测各平台回答中…</span>
      </div>
      <CompetitorPanel
        v-else-if="round.analysis"
        :analysis="round.analysis"
        @create-strategy="emit('create-strategy', $event)"
      />
    </div>
  </article>
</template>

<script setup>
import { computed } from "vue";
import CompetitorPanel from "./CompetitorPanel.vue";
import { platformColor } from "../../../utils/platformTheme.js";

const props = defineProps({
  round: { type: Object, required: true },
  index: { type: Number, default: 1 },
});
const emit = defineEmits(["create-strategy"]);

const platforms = computed(() => {
  if (props.round.platforms?.length) return props.round.platforms;
  return (props.round.results || [])
    .map((item) => item.platform)
    .filter(Boolean);
});
const statusText = computed(() => {
  if (props.round.pending) return "待开始";
  return props.round.status === "monitoring" ? "监测中" : "监测完成";
});
const statusClass = computed(() => ({
  "round-status--pending": !!props.round.pending,
  "round-status--monitoring":
    props.round.status === "monitoring" && !props.round.pending,
  "round-status--done":
    !props.round.pending && props.round.status !== "monitoring",
}));
</script>

<style scoped>
.round-card {
  position: relative;
  overflow: hidden;
  width: 100%;
  border: 1px solid #dbe4f5;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 6px 20px rgb(23 43 99 / 4%);
}

.round-card::before {
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: linear-gradient(90deg, #2f6bff, #7aa2ff 50%, #c5d8ff);
  content: "";
}

.round-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #e9eef9;
  background: linear-gradient(90deg, #f4f8ff, #fbfdff 70%);
}

.round-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.round-title strong {
  color: #1e3a8a;
  font-size: calc(var(--geo-font-size-base) + 1px);
}

.round-title span {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.round-status {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: var(--geo-font-size-base);
  white-space: nowrap;
}

.round-status--monitoring {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

.round-status--done {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.round-status--pending {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}

.round-meta {
  margin: 12px 16px 0;
  padding: 10px 12px;
  border: 1px solid #e8eefb;
  border-radius: 10px;
  background: #f8faff;
}

.round-question {
  margin: 0;
  color: #334155;
}

.round-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  font-size: var(--geo-font-size-base);
}

.round-body {
  padding: 12px 16px 16px;
}

.platforms-label {
  color: var(--el-text-color-secondary);
}

.platforms-note {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.platform-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border: 1px solid var(--platform-color);
  border-radius: 10px;
  color: var(--platform-color);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 18px;
}

.platform-chip__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--platform-color);
}

.pending,
.monitoring {
  padding: 12px;
  border-radius: 8px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}

.monitoring {
  display: flex;
  align-items: center;
  gap: 10px;
}

.spinner {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  border: 2px solid var(--el-color-primary-light-5);
  border-top-color: var(--el-color-primary);
  border-radius: 50%;
  animation: monitor-spin 0.8s linear infinite;
}

@keyframes monitor-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
