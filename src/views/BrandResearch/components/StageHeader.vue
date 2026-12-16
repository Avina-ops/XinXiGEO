<template>
  <header class="card-header">
    <ElIcon class="stage-icon">
      <component :is="icon" />
    </ElIcon>
    <h3>{{ title }}</h3>
    <span
      class="status"
      :class="{ confirmed }"
    >
      {{ confirmed ? "已确认" : "待确认" }}
    </span>
  </header>
</template>

<script setup>
import { Document } from "@element-plus/icons-vue";
import { ElIcon } from "element-plus";

/**
 * 阶段标题组件
 * @param {string} title - 阶段标题
 * @param {boolean} confirmed - 是否已确认
 * @param {Object|Function} icon - 图标组件
 */
defineProps({
  title: {
    type: String,
    required: true,
  },
  confirmed: Boolean,
  icon: {
    type: [Object, Function],
    default: Document,
  },
});
</script>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 19px;
  border-bottom: 1px solid #dfe8fb;
  border-radius: 13px 13px 0 0;
  background: linear-gradient(90deg, #edf3ff 0%, #f7faff 100%);
}

.stage-icon {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: #e0ebff;
  color: #2f6bff;
  font-size: 16px;
}

h3 {
  margin: 0;
  color: var(--insight-text);
  font-size: var(--chat-title);
  font-weight: 700;
  line-height: 1.4;
}

.status {
  margin-left: auto;
  padding: 0 10px;
  border-radius: 14px;
  background: #f4f6fa;
  color: var(--insight-muted);
  font-size: var(--chat-small);
  line-height: 25px;
}

.status.confirmed {
  background: transparent;
  color: #18a06e;
  font-weight: 600;
}

.status.confirmed::before {
  margin-right: 4px;
  content: "✓";
}
</style>
