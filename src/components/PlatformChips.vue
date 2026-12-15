<template>
  <!-- 平台标识列表 -->
  <span
    v-for="name in platforms"
    :key="name"
    class="platform-chip"
    :style="{ '--platform-color': platformColor(name) }"
  >
    <span class="platform-chip__dot"></span>{{ name }}
  </span>
</template>

<script setup>
import { platformColor } from "../utils/platformTheme.js";

defineProps({
  platforms: {
    type: Array,
    required: true,
  },
});
</script>
