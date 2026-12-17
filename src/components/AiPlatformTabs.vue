<template>
  <!-- AI 平台选项卡组件 -->
  <ElRadioGroup
    v-model="selected"
    class="platform-tabs"
    aria-label="AI 平台"
  >
    <ElRadioButton
      v-for="name in platforms"
      :key="name"
      :value="name"
    >
      <AiPlatform
        :name="name"
        show-name
      />
    </ElRadioButton>
  </ElRadioGroup>
</template>

<script setup>
import { ElRadioButton, ElRadioGroup } from "element-plus";
import AiPlatform from "./AiPlatform.vue";

/**
 * AI 平台选项卡组件
 */
defineProps({
  platforms: {
    type: Array,
    required: true,
  },
});
const selected = defineModel({ type: String, required: true });
</script>

<style scoped>
.platform-tabs {
  --platform-icon-size: 20px;
  row-gap: 6px;
}

.platform-tabs :deep(.el-radio-button__inner) {
  padding: 7px 14px;
}
</style>
