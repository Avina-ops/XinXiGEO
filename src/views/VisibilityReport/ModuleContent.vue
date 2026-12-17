<template>
  <LoadingPanel v-if="state.loading" />
  <ErrorBar
    v-else-if="state.error"
    :message="state.error"
    @retry="emit('retry')"
  />
  <slot v-else-if="state.data" />
</template>

<script setup>
import LoadingPanel from "../../components/LoadingPanel.vue";
import ErrorBar from "../../components/ErrorBar.vue";

defineProps({
  state: {
    type: Object,
    required: true,
  },
});
const emit = defineEmits(["retry"]);
</script>
