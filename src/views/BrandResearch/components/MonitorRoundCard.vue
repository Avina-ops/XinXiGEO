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
        <div class="diagnosis-head">
          <strong>诊断摘要</strong>
          <p>
            {{ round.summary.questionCount }} 个问题 ·
            {{ round.summary.platformCount }} 个平台 ·
            {{ round.summary.total }} 条有效回答
          </p>
        </div>
        <div class="visibility">
          <ElProgress
            v-if="visibility.score !== null"
            type="circle"
            :percentage="visibility.score"
            :width="112"
            :stroke-width="12"
            color="#3464f4"
            aria-label="品牌 AI 可见度"
          >
            <strong class="score">{{ visibility.score }}</strong>
            <small>满分 100</small>
          </ElProgress>
          <div class="visibility-copy">
            <strong>品牌 AI 可见度</strong>
            <ElTag
              size="small"
              round
              :type="visibility.tagType"
            >
              {{ visibility.level }}
            </ElTag>
            <p>{{ round.summary.insight }}</p>
          </div>
          <ElButton
            v-if="visibility.score !== null"
            class="strategy-btn"
            type="primary"
            @click="emit('create-strategy')"
          >
            制定优化策略
            <ElIcon class="strategy-btn__icon">
              <Right />
            </ElIcon>
          </ElButton>
        </div>
        <dl class="metrics">
          <div
            v-for="metric in round.summary.metrics"
            :key="metric.label"
            :class="{
              'is-alert': metric.label === '参数偏差' && metric.value > 0,
            }"
          >
            <dt>{{ metric.label }}</dt>
            <dd>{{ metric.value }}</dd>
            <small>{{ metric.detail }}</small>
          </div>
        </dl>
        <p class="diagnosis-note">
          前三项仅统计不点名的品类和场景提问，共
          {{ round.summary.samples }} 条回答。
        </p>
      </section>
      <div
        v-else
        class="round-question"
      >
        <span class="round-question-label">监测范围</span>
        <p>
          共 {{ monitor.questions.length }} 条问句，可在上方提问意图中查看详情。
        </p>
      </div>
      <div class="round-platforms">
        <span class="platforms-label">监测平台：</span>
        <PlatformChips :platforms="platforms" />
        <span class="platforms-note">
          每条问句采样 {{ round.sampleTotal }} 轮 ·
          {{ monitor.scheduleLabel }} · 每份报告 {{ round.points }} 积分
        </span>
      </div>
    </div>

    <div class="round-body">
      <div
        v-if="round.status === 'pending'"
        class="pending"
      >
        开始日期未到，本轮监测待开始。
      </div>
      <div
        v-else-if="round.status === 'running'"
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
import { ElButton, ElIcon, ElProgress, ElTag } from "element-plus";
import { Right } from "@element-plus/icons-vue";
import CompetitorPanel from "./CompetitorPanel.vue";
import PlatformChips from "../../../components/PlatformChips.vue";

/**
 * 监测轮卡片
 * @param {Object} monitor - 品牌监测配置
 * @param {Object} round - 监测轮数据
 * @param {Number} index - 监测轮索引
 */
const props = defineProps({
  monitor: {
    type: Object,
    required: true,
  },
  round: {
    type: Object,
    required: true,
  },
  index: {
    type: Number,
    default: 1,
  },
});
const emit = defineEmits(["create-strategy"]);

const visibility = computed(() => props.round.summary.visibility);

// 监测平台
const platforms = computed(() => {
  if (props.round.platforms?.length) return props.round.platforms;
  return (props.round.results || [])
    .map((item) => item.platform)
    .filter(Boolean);
});

// 监测状态文本
const statusText = computed(() => {
  if (props.round.status === "pending") return "待开始";
  if (props.round.status === "running") return "监测中";
  return "诊断完成";
});

// 监测状态类名
const statusClass = computed(() => ({
  "round-status--pending": props.round.status === "pending",
  "round-status--monitoring": props.round.status === "running",
  "round-status--done": props.round.status === "completed",
}));
</script>

<style scoped>
.diagnosis {
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.diagnosis-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
}

.diagnosis-head strong {
  color: var(--insight-text);
  font-size: var(--chat-title);
  font-weight: 700;
}

.diagnosis-head p {
  margin: 0;
  color: var(--insight-muted);
  font-size: var(--chat-small);
}

.diagnosis-note {
  margin: 0 0 12px;
  color: var(--insight-muted);
  font-size: var(--chat-small);
  line-height: 1.6;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(136px, 1fr));
  gap: 12px;
  margin: 14px 0 12px;
}

.metrics div {
  padding: 14px 16px;
  border: 1px solid #e9edf5;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 2px rgb(16 24 40 / 4%);
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;
}

.metrics div:hover {
  border-color: #d6e2ff;
  box-shadow: 0 6px 16px rgb(35 74 150 / 8%);
  transform: translateY(-1px);
}

.metrics dt {
  color: var(--insight-muted);
  font-size: calc(var(--geo-font-size-base) - 1px);
}

.metrics dd {
  margin: 6px 0 4px;
  color: var(--insight-text);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.metrics .is-alert dd {
  background: linear-gradient(100deg, #f04438, #d92d20 55%, #b42318);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.metrics small {
  display: block;
  margin: 0;
  color: var(--insight-muted);
  font-size: var(--chat-small);
  line-height: 1.5;
}

.visibility {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 14px;
  padding: 16px 20px;
  border: 1px solid #e1e9f9;
  border-radius: 14px;
  background: linear-gradient(105deg, #fff 55%, #f5f8ff);
  box-shadow: 0 3px 12px #1535700a;
}

.score {
  display: block;
  color: var(--insight-text);
  font-size: 18px;
  line-height: 1.25;
}

.visibility-copy {
  flex: 1 1 320px;
  min-width: 0;
  color: var(--insight-text);
}

.visibility-copy strong {
  margin-right: 10px;
}

.visibility-copy p {
  margin: 6px 0;
  color: var(--insight-muted);
  font-size: var(--chat-small);
}

.visibility small {
  color: var(--insight-muted);
  font-size: var(--chat-small);
}

.visibility .el-button.strategy-btn {
  flex: none;
  height: 34px;
  padding: 0 18px;
  border: 0;
  border-radius: 0;
  background: linear-gradient(90deg, #f04438, #d92d20);
  color: #fff;
  font-size: var(--chat-small);
  font-weight: 600;
  box-shadow: 0 4px 10px rgb(217 45 32 / 24%);
  transition:
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.visibility .el-button.strategy-btn:hover,
.visibility .el-button.strategy-btn:focus-visible {
  background: linear-gradient(90deg, #e63a2f, #c72217);
  color: #fff;
  box-shadow: 0 5px 12px rgb(217 45 32 / 30%);
}

.visibility .el-button.strategy-btn:active {
  background: linear-gradient(90deg, #d63428, #b91c12);
  color: #fff;
}

.strategy-btn__icon {
  margin-left: 6px;
  font-size: var(--chat-small);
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
  color: var(--insight-accent);
  font-size: var(--chat-title);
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
  margin: 16px 16px 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.round-question {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
  margin: 0;
  color: var(--insight-text);
  font-size: var(--geo-font-size-base);
  line-height: 1.75;
}

.round-question-label {
  flex: none;
  padding: 1px 8px;
  border-radius: 6px;
  background: #eef4ff;
  color: var(--insight-accent);
  font-size: var(--chat-small);
  font-weight: 600;
  line-height: 20px;
}

.round-question p {
  flex: 1 1 320px;
  min-width: 0;
  margin: 0;
}

.round-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 12px 0 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef1f6;
  font-size: var(--geo-font-size-base);
}

.round-body {
  padding: 14px 16px 16px;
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
