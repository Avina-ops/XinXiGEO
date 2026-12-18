<template>
  <article
    class="message"
    :class="{ outgoing }"
    :aria-label="outgoing ? '用户消息' : '助手回复'"
  >
    <strong v-if="event.title !== '产品输入'">{{ title }}</strong>
    <p>{{ event.text }}</p>
  </article>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({ event: { type: Object, required: true } });
const title = computed(() =>
  props.event.title === "已记录模拟更新" ? "已记录更新" : props.event.title,
);
const legacyUserTitles = [
  "产品输入",
  "已确认监控配置",
  "已确认 GEO 优化任务",
  "已记录更新",
];
const outgoing = computed(() =>
  props.event.role
    ? props.event.role === "user"
    : legacyUserTitles.includes(title.value),
);
</script>

<style scoped>
.message {
  box-sizing: border-box;
  width: fit-content;
  max-width: 90%;
  margin: 12px auto 12px 0;
  padding: 12px 16px;
  background: #fff;
  border: 1px solid #dce4eb;
  border-radius: 4px 14px 14px;
  overflow-wrap: anywhere;
}

.outgoing {
  margin-left: auto;
  margin-right: 0;
  background: #e9f3ff;
  border-color: #d3e6ff;
  border-radius: 14px 4px 14px 14px;
}

p {
  margin: 0;
  white-space: pre-line;
  line-height: 1.65;
}

strong + p {
  margin-top: 6px;
}
</style>
