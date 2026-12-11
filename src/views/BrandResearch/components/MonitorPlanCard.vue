<template>
  <article class="plan-card">
    <header class="plan-header">
      <strong>本轮监测项目计划</strong>
      <span
        v-if="executed"
        class="plan-done"
      >
        已确认
      </span>
    </header>
    <div class="plan-detail">
      <div class="plan-section">
        <div class="section-heading">
          <span>监测问题</span>
          <span class="question-count">
            {{ config.questions.length }} 个问题
          </span>
        </div>
        <ol class="plan-questions">
          <li
            v-for="question in config.questions"
            :key="question.id"
          >
            {{ question.text }}
          </li>
        </ol>
      </div>
      <div class="plan-section">
        <div class="section-heading">监测平台</div>
        <div class="plan-platforms">
          <span
            v-for="name in config.platforms"
            :key="name"
            class="platform-chip"
            :style="{ '--platform-color': platformColor(name) }"
          >
            <span class="platform-chip__dot"></span>{{ name }}
          </span>
        </div>
      </div>
      <div class="plan-summary">
        <div class="summary-item">
          <span>采样次数</span
          ><strong>每题每平台 {{ config.sampleCount }} 次</strong>
        </div>
        <div class="summary-item">
          <span>起止日期</span
          ><strong>{{ config.startDate }} 至 {{ config.endDate }}</strong>
        </div>
        <div class="summary-item plan-points">
          <span>本轮监测消耗</span
          ><strong>{{ points }} <small>积分</small></strong>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { platformColor } from "../../../utils/platformTheme.js";

defineProps({
  config: { type: Object, required: true },
  executed: { type: Boolean, default: false },
  points: { type: Number, required: true },
});
</script>

<style scoped>
.plan-card {
  width: 100%;
  padding: 0 16px 16px;
  border: 1px solid #e1e7f1;
  border-radius: 12px;
  background: #fcfdff;
}

.plan-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 -16px 12px;
  padding: 12px 16px;
  border-bottom: 1px dashed #dbe3f0;
  border-radius: 12px 12px 0 0;
  background: #f5f7fb;
}

.plan-header strong {
  color: #334155;
}

.plan-done {
  color: var(--el-color-success);
  font-size: var(--geo-font-size-base);
}

.plan-section {
  padding: 14px 0;
  border-top: 1px solid #edf0f5;
}

.plan-section:first-of-type {
  padding-top: 4px;
  border-top: 0;
}
.section-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  color: #475569;
  font-weight: 600;
}
.question-count {
  color: #94a3b8;
  font-size: var(--geo-font-size-base);
  font-weight: 400;
}
.plan-questions {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0 0 0 24px;
  color: #334155;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.plan-questions li::marker {
  color: #8ca4c8;
}

.plan-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.plan-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  padding: 14px 16px;
  border-radius: 8px;
  background: #f6f8fc;
}
.summary-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  color: #64748b;
  font-size: var(--geo-font-size-base);
}
.summary-item strong {
  color: #334155;
  font-size: var(--geo-font-size-base);
  font-weight: 500;
  overflow-wrap: anywhere;
}
.plan-points strong {
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}
.plan-points small {
  font-size: var(--geo-font-size-base);
  font-weight: 400;
}
</style>
