<template>
  <article class="plan-card">
    <header class="plan-header">
      <strong>本轮监控项目计划</strong>
      <span
        v-if="executed"
        class="plan-done"
      >
        已确认
      </span>
    </header>
    <div class="plan-detail">
      <div class="plan-questions">
        <span>监控问题：</span>
        <p
          v-for="question in config.questions"
          :key="question.id"
        >
          {{ question.text }}
        </p>
      </div>
      <p>采样次数：每题每平台 {{ config.sampleCount }} 次</p>
      <p class="plan-platforms">
        <span class="plan-label">监控平台：</span>
        <span
          v-for="name in config.platforms"
          :key="name"
          class="platform-chip"
          :style="{ '--platform-color': platformColor(name) }"
        >
          <span class="platform-chip__dot"></span>{{ name }}
        </span>
      </p>
      <p>起止日期：{{ config.startDate }} 至 {{ config.endDate }}</p>
      <p class="plan-points">
        本轮监控消耗：<strong>{{ points }}</strong> 积分
      </p>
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
  padding: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  background: #fff;
}

.plan-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.plan-done {
  color: var(--el-color-success);
  font-size: 12px;
}

.plan-detail p {
  margin: 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.plan-questions p {
  margin-top: 2px;
}

.plan-points {
  margin-top: 4px !important;
  color: var(--el-text-color-regular);
}

.plan-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.plan-points strong {
  color: var(--el-color-primary);
  font-size: 16px;
}
</style>
