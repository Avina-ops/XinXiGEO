<template>
  <!-- 公共加载遮罩 -->
  <div
    v-loading="true"
    role="status"
    aria-label="正在加载"
    aria-busy="true"
    class="loading-panel"
  />
</template>

<style scoped>
.loading-panel {
  min-height: 160px;
  border-radius: 12px;
  background: #fff;
  isolation: isolate;
}
</style>
