<template>
  <ElSteps
    :active="active"
    finish-status="success"
    align-center
    class="research-steps"
  >
    <ElStep title="输入产品名称" />
    <ElStep title="确认品牌资料" />
    <ElStep title="监测配置" />
    <ElStep title="查看基线诊断" />
  </ElSteps>
</template>

<script setup>
import { ElStep, ElSteps } from "element-plus";

defineProps({
  active: { type: Number, default: 0 },
});
</script>

<style scoped>
.research-steps {
  flex: 1;
  min-width: 0;
}

.research-steps :deep(.el-step__icon) {
  width: 18px;
  height: 18px;
  font-size: var(--geo-font-size-base);
}

.research-steps :deep(.el-step__title) {
  font-size: var(--geo-font-size-base);
  line-height: 24px;
}

.research-steps :deep(.el-step__line) {
  top: 8px;
}
</style>
