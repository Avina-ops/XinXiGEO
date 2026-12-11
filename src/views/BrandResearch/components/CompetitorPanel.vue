<template>
  <article class="competitor-card">
    <MonitorResultTable
      :rows="analysis.rows"
      :sample-total="analysis.sampleTotal"
    />

    <div
      v-if="analysis.findings.length"
      class="findings"
    >
      <h4 class="findings-title">
        <ElIcon>
          <MagicStick />
        </ElIcon>
        可发起优化的发现
      </h4>
      <div
        v-for="finding in analysis.findings"
        :key="finding.id"
        class="finding"
      >
        <span>{{ finding.text }}</span>
        <ElButton
          link
          type="primary"
          @click="emit('create-strategy', finding)"
          >创建策略</ElButton
        >
      </div>
    </div>
  </article>
</template>

<script setup>
import { ElButton, ElIcon } from "element-plus";
import { MagicStick } from "@element-plus/icons-vue";
import MonitorResultTable from "../../../components/MonitorResultTable.vue";

defineProps({
  analysis: { type: Object, required: true },
});
const emit = defineEmits(["create-strategy"]);
</script>

<style scoped>
.competitor-card {
  width: 100%;
  margin-bottom: 12px;
}

.findings {
  overflow: hidden;
  margin-top: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 10px;
}

.findings-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 10px 14px;
  border-left: 3px solid var(--geo-color-primary);
  background: var(--el-color-primary-light-9);
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.findings-title .el-icon {
  color: var(--geo-color-primary);
}

.finding {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 14px;
  padding: 8px 0;
  border-top: 1px solid var(--el-border-color-lighter);
}

.finding:first-of-type {
  border-top: 0;
}
</style>
