<template>
  <!-- 排名列组件 -->
  <ElTable
    :data="rows"
    :row-key="rowKey"
  >
    <!-- 排名列组件 -->
    <ReportRankColumn />
    <!-- 表格 -->
    <ElTableColumn
      v-for="(label, index) in labels"
      :key="label"
      :label="label"
      :min-width="label === '域名' ? 225 : index === 0 ? 154 : 106"
    >
      <template #header>
        <span class="table-head">
          {{ label }}
          <ElTooltip
            v-if="headerTips[label]"
            :content="headerTips[label]"
            placement="top"
            width="280"
          >
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </span>
      </template>
      <template #default="{ row }">
        <a
          v-if="label === '域名' && citationUrl(row[index])"
          :href="citationUrl(row[index])"
          target="_blank"
          rel="noopener noreferrer"
          >{{ row[index] }}</a
        >
        <span
          v-else
          :class="{ target: row[0] === target }"
          >{{ row[index] }}</span
        >
      </template>
    </ElTableColumn>
  </ElTable>
</template>

<script setup>
import ReportRankColumn from "../../components/ReportRankColumn.vue";
import { citationUrl } from "../../utils/reportCitations.js";
import { ElIcon, ElTable, ElTableColumn, ElTooltip } from "element-plus";
import { QuestionFilled } from "@element-plus/icons-vue";

const props = defineProps({
  target: String,
  labels: {
    type: Array,
    required: true,
  },
  rows: {
    type: Array,
    required: true,
  },
  headerTips: {
    type: Object,
    default: () => ({}),
  },
});
const rowKey = (row) => (props.labels[1] === "域名" ? row[1] : row[0]);
</script>

<style scoped>
.table-head {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tip-icon {
  color: #9aaac2;
  font-size: 14px;
  cursor: help;
}

.tip-icon:hover {
  color: #3275ee;
}

a {
  color: #3266eb;
  overflow-wrap: anywhere;
}

a:hover {
  text-decoration: underline;
}

.target {
  color: #2459cc;
  font-weight: 600;
}

/* 手机端：单元格内长域名、长站点名换行显示，避免被裁切 */
@media (max-width: 768px) {
  :deep(.el-table .cell) {
    white-space: normal;
    word-break: break-all;
    overflow-wrap: anywhere;
  }
}
</style>
