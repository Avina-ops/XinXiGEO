<template>
  <article class="competitor-card">
    <div class="result-wrap">
      <MonitorResultTable
        :rows="analysis.rows"
        :sample-total="analysis.sampleTotal"
      />
    </div>

    <div
      v-if="analysis.findings.length"
      class="findings"
    >
      <h4 class="findings-title">
        <ElIcon>
          <MagicStick />
        </ElIcon>
        诊断发现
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
        >
          创建策略
        </ElButton>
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
}

.result-wrap {
  overflow: hidden;
  border-radius: 10px;
}

.findings {
  overflow: hidden;
  margin-top: 16px;
  border: 1px solid var(--el-color-warning-light-7);
  border-radius: 10px;
  background: #fffdf8;
}

.findings-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 10px 14px;
  border-left: 3px solid var(--el-color-warning);
  background: var(--el-color-warning-light-9);
  color: #92400e;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.findings-title .el-icon {
  color: var(--el-color-warning);
}

.finding {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 14px;
  padding: 8px 0;
  border-top: 1px solid #f2ead9;
  color: #475569;
}

.finding:first-of-type {
  border-top: 0;
}
</style>
