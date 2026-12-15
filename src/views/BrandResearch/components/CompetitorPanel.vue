<template>
  <article class="competitor-card">
    <div class="question-picker">
      <div class="picker-heading">
        <strong class="picker-title">
          <ElIcon>
            <DataAnalysis />
          </ElIcon>
          <span>逐题查看</span>
        </strong>
      </div>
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
      <div class="findings-content">
        <h4 class="findings-title">
          <ElIcon>
            <MagicStick />
          </ElIcon>
          当前问题的诊断发现
        </h4>
        <p
          v-for="finding in findings"
          :key="finding.id"
          class="finding"
        >
          {{ finding.text }}
        </p>
      </div>
      <ElButton
        class="finding-btn"
        type="primary"
        @click="emit('create-strategy')"
      >
        制定优化策略
        <ElIcon class="finding-btn__icon">
          <Right />
        </ElIcon>
      </ElButton>
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElButton, ElIcon, ElOption, ElSelect } from "element-plus";
import { DataAnalysis, MagicStick, Right } from "@element-plus/icons-vue";
import MonitorResultTable from "../../../components/MonitorResultTable.vue";

/**
 * 竞争对手分析面板
 * @param {Object} analysis - 竞争对手分析数据
 * @param {Array} results - 监测结果数据
 * @param {string} results[].questionId - 监测问题 ID
 * @param {string} results[].platform - 平台名称
 * @param {string} results[].text - 监测结果文本
 * @param {number} results[].findingCount - 发现数量
 * @param {string} results[].finding - 发现文本
 */
const props = defineProps({
  analysis: {
    type: Object,
    required: true,
  },
  results: {
    type: Array,
    required: true,
  },
});
const emit = defineEmits(["create-strategy"]);

const questionId = ref(props.analysis.questions[0].id);
const rows = computed(() =>
  props.results.filter((row) => row.questionId === questionId.value),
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

.picker-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
}

.picker-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: calc(var(--geo-font-size-base) + 1px);
  font-weight: 700;
  white-space: nowrap;
}

.picker-title .el-icon {
  color: #e04136;
  font-size: calc(var(--geo-font-size-base) + 2px);
}

.picker-title span {
  background: linear-gradient(90deg, #f04438, #c9281d);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.question-picker :deep(.el-select) {
  width: 100%;
  max-width: 560px;
}

.question-picker :deep(.el-select__wrapper) {
  min-height: 36px;
  padding: 4px 14px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: #f2f4f7;
  box-shadow: none;
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.question-picker :deep(.el-select__wrapper:hover) {
  background: #eef1f6;
}

.question-picker :deep(.el-select__wrapper.is-focused) {
  border-color: #f4b9b4;
  background: #fff;
  box-shadow: 0 0 0 3px rgb(240 68 56 / 10%);
}

.question-picker :deep(.el-select__selected-item) {
  color: #344054;
  font-weight: 500;
}

.result-wrap {
  overflow: hidden;
  border: 1px solid #e9edf4;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 10px rgb(16 24 40 / 4%);
}

.result-wrap :deep(.el-table) {
  --el-table-border-color: #eef1f6;
  --el-table-row-hover-bg-color: #f8fbff;
  color: #1d2129;
  font-size: 14px;
}

.result-wrap :deep(th.el-table__cell) {
  padding: 12px 0;
  background: #f7f9fc;
  color: #1d2129;
  font-size: 13px;
  font-weight: 600;
}

.result-wrap :deep(td.el-table__cell) {
  padding: 15px 0;
  color: #1d2129;
}

.result-wrap :deep(.el-table--border .el-table__cell) {
  border-right: 0;
}

.result-wrap :deep(.platform-cell strong) {
  color: #1d2129;
  font-weight: 600;
}

.result-wrap :deep(.platform-badge) {
  width: 8px;
  height: 8px;
  overflow: hidden;
  border-radius: 50%;
  font-size: 0;
  line-height: 0;
}

.result-wrap :deep(.platform-tag) {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}

.result-wrap :deep(.cite-value) {
  color: #1d2129;
}

.result-wrap :deep(.text-muted) {
  color: #667085;
}

.result-wrap :deep(.el-table__inner-wrapper::before) {
  background-color: #eef1f6;
}

.result-wrap :deep(.el-button.is-link) {
  font-weight: 600;
}

.findings {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 14px;
  padding: 14px 16px;
  border: 1px solid #fbe7c2;
  border-radius: 12px;
  background: linear-gradient(120deg, #fffaf0, #fff6e5);
}

.findings-content {
  flex: 1 1 320px;
  min-width: 0;
}

.findings-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 6px;
  padding: 0;
  color: #93370d;
  font-size: calc(var(--geo-font-size-base) + 1px);
  font-weight: 700;
}

.findings-title .el-icon {
  color: #f79009;
  font-size: calc(var(--geo-font-size-base) + 2px);
}

.finding {
  margin: 0;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: #475467;
}

.finding + .finding {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #f2e0bd;
}

.finding-btn.el-button {
  flex: none;
  height: 34px;
  padding: 0 18px;
  border: 0;
  border-radius: 0;
  background: linear-gradient(90deg, #f04438, #d92d20);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 10px rgb(217 45 32 / 24%);
  transition:
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.finding-btn.el-button:hover,
.finding-btn.el-button:focus-visible {
  background: linear-gradient(90deg, #e63a2f, #c72217);
  color: #fff;
  box-shadow: 0 5px 12px rgb(217 45 32 / 30%);
}

.finding-btn.el-button:active {
  background: linear-gradient(90deg, #d63428, #b91c12);
  color: #fff;
}

.finding-btn__icon {
  margin-left: 6px;
  font-size: 13px;
}

@media (max-width: 720px) {
  .question-picker {
    grid-template-columns: minmax(0, 1fr);
  }

  .question-picker :deep(.el-select) {
    max-width: none;
  }
}
</style>
