<template>
  <header class="card-header">
    <ElIcon class="document-icon">
      <Document />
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

defineProps({
  title: {
    type: String,
    required: true,
  },
  confirmed: Boolean,
});
</script>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 19px;
  border-bottom: 1px solid #edf1f7;
}

.document-icon {
  width: 27px;
  height: 27px;
  border-radius: 8px;
  background: #eaf0ff;
  color: var(--insight-accent);
  font-size: 16px;
}

h3 {
  margin: 0;
  font-size: var(--chat-title);
  font-weight: 600;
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
  background: #eaf8f2;
  color: #167755;
}
</style>
