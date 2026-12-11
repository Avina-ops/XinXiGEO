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
  position: sticky;
  top: 0;
  z-index: 2;
  flex: 0 0 auto;
  padding: 12px 24px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-blank);
}
</style>
