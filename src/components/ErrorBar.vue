<template>
  <!-- 加载失败提示条 -->
  <p
    class="error-bar"
    role="alert"
  >
    <span>{{ message }}</span>
    <ElButton
      link
      type="primary"
      @click="emit('retry')"
    >
      重试
    </ElButton>
  </p>
</template>

<script setup>
import { ElButton } from "element-plus";

defineProps({
  message: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["retry"]);
</script>
