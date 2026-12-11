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
      <span class="platforms-note">每平台采样 {{ round.sampleTotal }} 次</span>
    </div>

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
  width: 100%;
  padding: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  background: #fff;
}

.round-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.round-title {
  display: flex;
  align-items: center;
  gap: 8px;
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

.round-question {
  margin: 8px 0 4px;
}

.round-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0 0 12px;
  font-size: var(--geo-font-size-base);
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
