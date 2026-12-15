<template>
  <article class="competitor-card">
    <div class="question-picker">
      <strong>逐题查看</strong>
      <ElSelect
        v-model="questionId"
        aria-label="选择监测问题"
      >
        <ElOption
          v-for="item in analysis.questions"
          :key="item.id"
          :value="item.id"
          :label="
            item.findingCount
              ? item.label + '（' + item.findingCount + ' 项发现）'
              : item.label
          "
        />
      </ElSelect>
    </div>
    <div class="result-wrap">
      <MonitorResultTable
        :key="questionId"
        :rows="rows"
      />
    </div>

    <div
      v-if="findings.length"
      class="findings"
    >
      <h4 class="findings-title">
        <ElIcon>
          <MagicStick />
        </ElIcon>
        当前问题的诊断发现
      </h4>
      <div
        v-for="finding in findings"
        :key="finding.id"
        class="finding"
      >
        <span>{{ finding.text }}</span>
        <ElButton
          link
          type="primary"
          @click="emit('create-strategy')"
        >
          制定优化策略
        </ElButton>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElButton, ElIcon, ElOption, ElSelect } from "element-plus";
import { MagicStick } from "@element-plus/icons-vue";
import MonitorResultTable from "../../../components/MonitorResultTable.vue";

/**
 * 竞争对手分析面板
 * @param {Object} analysis - 竞争对手分析数据
 */
const props = defineProps({
  analysis: { type: Object, required: true },
});
const emit = defineEmits(["create-strategy"]);

const questionId = ref(props.analysis.questions[0].id);
const rows = computed(() =>
  props.analysis.rows.filter((row) => row.questionId === questionId.value),
);
const findings = computed(() =>
  props.analysis.findings.filter(
    (item) => item.questionId === questionId.value,
  ),
);
</script>

<style scoped>
.competitor-card {
  width: 100%;
}

.question-picker {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-size: var(--geo-font-size-base);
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
