<template>
  <!-- AI 平台图标组件 -->
  <ElTooltip
    :content="name"
    :disabled="showName || !icon"
    placement="top"
  >
    <span
      class="ai-platform"
      :tabindex="icon && !showName ? 0 : undefined"
    >
      <img
        v-if="icon"
        :src="icon"
        :alt="showName ? '' : name"
        @error="failed = icon"
      />
      <span v-if="showName || !icon">{{ name || "—" }}</span>
    </span>
  </ElTooltip>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElTooltip } from "element-plus";
import { platformIcon } from "../utils/platformTheme.js";

const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  showName: Boolean,
});
const failed = ref("");
const icon = computed(() => {
  const src = platformIcon(props.name);
  return src === failed.value ? "" : src;
});
</script>

<style scoped>
.ai-platform {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  gap: 7px;
  white-space: nowrap;
}

.ai-platform img {
  display: block;
  width: var(--platform-icon-size, 24px);
  height: var(--platform-icon-size, 24px);
  object-fit: contain;
  border-radius: 6px;
  background: white;
}
</style>
