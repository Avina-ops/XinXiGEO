<template>
  <article class="plan-card">
    <header class="plan-header">
      <strong>本轮监控项目计划</strong>
      <span v-if="executed" class="plan-done">已确认</span>
    </header>
    <div class="plan-detail">
      <p>监控问题：{{ config.question }}</p>
      <p class="plan-platforms">
        <span class="plan-label">监控平台：</span>
        <span v-for="name in config.platforms" :key="name" class="platform-chip"
          :style="{ '--platform-color': platformColor(name) }">
          <span class="platform-chip__dot"></span>{{ name }}
        </span>
      </p>
      <p>起止日期：{{ config.startDate }} 至 {{ config.endDate }}</p>
      <p v-if="points !== undefined" class="plan-points">
        <template v-if="points !== null">
          本轮监控消耗：<strong>{{ points }}</strong> 积分
        </template>
        <template v-else-if="pointsError">
          积分查询失败，
          <ElButton link type="primary" :disabled="busy" @click="emit('retry-points')">重试</ElButton>
        </template>
        <template v-else>正在查询本轮所需积分…</template>
      </p>
    </div>
  </article>
</template>

<script setup>
import { ElButton } from "element-plus";
import { platformColor } from "../../../utils/platformTheme.js";

defineProps({
  config: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  executed: { type: Boolean, default: false },
  points: { type: Number },
  pointsError: { type: Boolean, default: false },
});
const emit = defineEmits(["retry-points"]);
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

.plan-points .el-button {
  height: auto;
  padding: 0;
  vertical-align: baseline;
}
</style>
