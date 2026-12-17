<template>
  <!-- 品牌研究步骤 -->
  <ElSteps
    :active="active"
    finish-status="success"
    align-center
    :class="['research-steps', { 'research-steps--compact': compact }]"
  >
    <ElStep title="输入产品/品牌" />
    <template v-if="insight">
      <ElStep title="确认基本信息" />
      <ElStep title="确认品牌诊断信息" />
      <ElStep title="生成洞察报告" />
    </template>
    <template v-else>
      <ElStep title="确认诊断问句" />
      <ElStep title="配置平台与采样" />
      <ElStep title="执行诊断" />
    </template>
  </ElSteps>
</template>

<script setup>
import { ElStep, ElSteps } from "element-plus";

defineProps({
  active: {
    type: Number,
    default: 0,
  },
  compact: Boolean,
  insight: Boolean,
});
</script>

<style scoped>
.research-steps {
  flex: 1;
  min-width: 0;
}

.research-steps :deep(.el-step .el-step__icon) {
  width: 30px;
  height: 30px;
  border: 1.5px solid transparent;
  border-radius: 50%;
  background: #eef1f6;
  color: var(--insight-muted);
  font-size: 14px;
  font-weight: 600;
}

.research-steps :deep(.el-step .el-step__icon-inner) {
  font-size: 14px;
  font-weight: 600;
}

.research-steps :deep(.el-step .el-step__line) {
  top: 15px;
  height: 1px;
  background: #e2e7f0;
}

.research-steps :deep(.el-step .el-step__title) {
  margin-top: 10px;
  color: var(--insight-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
}

.research-steps :deep(.el-step__head.is-process .el-step__icon) {
  border-color: #2f6bff;
  background: #fff;
  box-shadow: 0 0 0 4px rgb(47 107 255 / 10%);
  color: var(--insight-accent);
}

.research-steps :deep(.el-step__head.is-success .el-step__icon) {
  border-color: #2f6bff;
  background: #fff;
  color: var(--insight-accent);
  box-shadow: none;
}

.research-steps :deep(.el-step__head.is-success .el-step__line) {
  background: #b9cffd;
}

.research-steps :deep(.el-step__title.is-process) {
  color: var(--insight-text);
  font-weight: 700;
}

.research-steps :deep(.el-step__title.is-success) {
  color: var(--insight-accent);
  font-weight: 600;
}

/* 对话头部紧凑版 */
.research-steps--compact :deep(.el-step .el-step__icon) {
  width: 24px;
  height: 24px;
}

.research-steps--compact :deep(.el-step .el-step__icon-inner) {
  font-size: 14px;
}

.research-steps--compact :deep(.el-step .el-step__line) {
  top: 12px;
}

.research-steps--compact :deep(.el-step .el-step__title) {
  margin-top: 6px;
  font-size: 14px;
  line-height: 18px;
}

.research-steps--compact :deep(.el-step__head.is-process .el-step__icon) {
  box-shadow: 0 0 0 3px rgb(47 107 255 / 10%);
}

/* 手机端：隐藏步骤标题，只保留序号图标，避免窄屏文字挤压 */
@media (max-width: 768px) {
  .research-steps :deep(.el-step__title) {
    display: none;
  }

  .research-steps :deep(.el-step .el-step__icon) {
    width: 26px;
    height: 26px;
  }

  .research-steps :deep(.el-step .el-step__line) {
    top: 13px;
  }
}
</style>
