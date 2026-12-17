<template>
  <progress
    v-if="pendingRequests"
    class="request-progress"
    aria-label="正在加载"
  />
  <ElConfigProvider :locale="zhCn">
    <RouterView />
  </ElConfigProvider>
</template>

<script setup>
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import { pendingRequests } from "./stores/modules/layout.js";
</script>

<style scoped>
.request-progress {
  position: fixed;
  inset: 0 0 auto;
  z-index: 4000;
  width: 100%;
  height: 3px;
  border: none;
  accent-color: var(--el-color-primary);
  pointer-events: none;
}
</style>
