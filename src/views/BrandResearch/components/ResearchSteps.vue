<template>
  <ElSteps
    :active="active"
    finish-status="success"
    align-center
    class="research-steps"
  >
    <ElStep title="输入产品名称" />
    <ElStep title="确认调研资料" />
    <ElStep title="配置监控任务" />
    <ElStep title="查看监测结果" />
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
