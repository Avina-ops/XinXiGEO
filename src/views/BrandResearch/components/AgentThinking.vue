<template>
  <article
    class="agent-thinking"
    :class="{ 'agent-thinking--emphasis': emphasis }"
    role="status"
    aria-live="polite"
  >
    <span
      class="agent-avatar"
      aria-hidden="true"
      >GEO</span
    >
    <div class="thinking-bubble">
      <span
        class="spinner"
        aria-hidden="true"
      ></span>
      <span class="thinking-copy">
        <strong>新熙GEO 正在执行指令</strong>
        <span class="thinking-text">{{ text }}</span>
      </span>
      <span
        class="dots"
        aria-hidden="true"
      >
        <i></i><i></i><i></i>
      </span>
    </div>
  </article>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: "正在处理，请稍候",
  },
  emphasis: {
    type: Boolean,
    default: false,
  },
});
</script>

<style scoped>
.agent-thinking {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 10px 0;
  animation: thinking-in 0.25s ease-out;
}

.agent-avatar {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: var(--el-color-primary);
  color: #fff;
  font:
    700 12px/1 Arial,
    sans-serif;
  letter-spacing: normal;
  white-space: nowrap;
}

.thinking-bubble {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100% - 44px);
  padding: 10px 14px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  background: #fff;
}

.spinner {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  border: 2px solid var(--el-color-primary-light-5);
  border-top-color: var(--el-color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.thinking-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.thinking-copy strong {
  font-size: var(--geo-font-size-base);
  color: var(--el-text-color-primary);
}

.thinking-text {
  font-size: var(--geo-font-size-base);
  color: var(--el-text-color-secondary);
  overflow-wrap: anywhere;
}

.dots {
  display: inline-flex;
  gap: 4px;
  margin-left: 2px;
}

.dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--el-color-primary);
  animation: dot-bounce 1.4s infinite ease-in-out both;
}

.dots i:nth-child(1) {
  animation-delay: -0.32s;
}

.dots i:nth-child(2) {
  animation-delay: -0.16s;
}

.agent-thinking--emphasis {
  margin: 16px 0;
}

.agent-thinking--emphasis .thinking-bubble {
  gap: 14px;
  padding: 16px 20px;
  border-color: var(--el-color-primary-light-5);
  background: var(--el-color-primary-light-9);
}

.agent-thinking--emphasis .spinner {
  width: 26px;
  height: 26px;
  border-width: 3px;
}

.agent-thinking--emphasis .dots i {
  width: 6px;
  height: 6px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes dot-bounce {
  0%,
  80%,
  100% {
    transform: scale(0);
    opacity: 0.5;
  }

  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes thinking-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
