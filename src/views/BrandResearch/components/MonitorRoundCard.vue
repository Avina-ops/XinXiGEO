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
      <section
        v-if="round.summary"
        class="diagnosis"
      >
        <strong>诊断摘要</strong>
        <p>
          {{ round.summary.questionCount }} 个问题 ·
          {{ round.summary.platformCount }} 个平台 ·
          {{ round.summary.total }} 条有效回答
        </p>
        <dl class="metrics">
          <div
            v-for="metric in round.summary.metrics"
            :key="metric.label"
          >
            <dt>{{ metric.label }}</dt>
            <dd>{{ metric.value }}</dd>
            <small>{{ metric.detail }}</small>
          </div>
        </dl>
        <p>
          前三项仅统计不含本品牌及产品名的品类和场景问题，共
          {{
            round.summary.samples
          }}
          条回答。官网引用率统计全部可追踪引用的回答。
        </p>
        <div class="insight">{{ round.summary.insight }}</div>
      </section>
      <p
        v-else
        class="round-question"
      >
        监测问题：{{ round.question }}
      </p>
      <div class="round-platforms">
        <span class="platforms-label">监测平台：</span>
        <PlatformChips :platforms="platforms" />
        <span class="platforms-note">
          每题每平台采样 {{ round.sampleTotal }} 次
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
        :results="round.results"
        @create-strategy="emit('create-strategy')"
      />
    </div>
  </article>
</template>

<script setup>
import { computed } from "vue";
import CompetitorPanel from "./CompetitorPanel.vue";
import PlatformChips from "../../../components/PlatformChips.vue";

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
.diagnosis {
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.diagnosis p,
.metrics small {
  margin: 6px 0;
  color: #61728c;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(118px, 1fr));
  gap: 10px;
  margin: 14px 0;
}

.metrics div {
  padding: 12px;
  border: 1px solid #e5ecf8;
  border-radius: 10px;
  background: #fff;
}

.metrics dd {
  margin: 4px 0;
  color: #2856d7;
  font-size: 22px;
  font-weight: 650;
}

.metrics div:last-child dd {
  color: #ae590a;
}

.insight {
  padding: 10px 14px;
  margin: 12px 0;
  border-radius: 8px;
  color: #244786;
  background: #edf4ff;
  overflow-wrap: anywhere;
}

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
