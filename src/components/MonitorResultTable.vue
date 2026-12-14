<template>
  <div>
    <!-- 监控结果展示组件-->
    <ElTable
      :data="rows"
      size="small"
      border
      stripe
      empty-text="本轮没有可比较的平台回答。"
    >
      <ElTableColumn
        label="平台"
        min-width="120"
      >
        <template #default="{ row }">
          <div class="platform-cell">
            <span
              class="platform-badge"
              :style="{ '--platform-color': platformColor(row.platform) }"
            >
              {{ platformInitial(row.platform) }}
            </span>
            <strong>{{ row.platform }}</strong>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn
        prop="competitor"
        label="实际提到的竞品"
        min-width="130"
        show-overflow-tooltip
      />
      <ElTableColumn
        label="品牌提及率"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          <span
            class="platform-tag"
            :class="row.mentionCount ? 'tag--mentioned' : 'tag--missing'"
          >
            {{ rateText(row.brandMentionRate) }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="顺位"
        min-width="90"
        align="center"
      >
        <template #default="{ row }">
          <span :class="{ 'text-muted': !row.position }">
            {{ row.position ? `第 ${row.position} 位` : "未上榜" }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="情感"
        min-width="80"
        align="center"
      >
        <template #default="{ row }">
          <span
            class="platform-tag"
            :class="`tag--${row.sentiment}`"
          >
            {{ SENTIMENT_LABELS[row.sentiment] }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="官网引用率"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          <span class="text-muted">
            {{ rateText(row.officialCiteRate) }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="参数偏差"
        min-width="100"
        align="center"
      >
        <template #default="{ row }">
          <span
            v-if="row.factIssues.length"
            class="platform-tag tag--negative"
          >
            疑似偏差
          </span>
          <span
            v-else
            class="text-muted"
            >—</span
          >
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="原文"
        min-width="70"
      >
        <template #default="{ row }">
          <ElButton
            link
            type="primary"
            @click="openAnswer(row)"
          >
            查看
          </ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <Transition name="answer">
      <div
        v-if="activeAnswer"
        class="answer-preview"
        :style="{ '--answer-accent': platformColor(activeAnswer.platform) }"
      >
        <div class="answer-preview__head">
          <span
            class="platform-badge"
            :style="{
              '--platform-color': platformColor(activeAnswer.platform),
            }"
          >
            {{ platformInitial(activeAnswer.platform) }}
          </span>
          <ElButton
            class="answer-preview__close"
            link
            aria-label="收起原文"
            @click="closeAnswer"
          >
            <ElIcon>
              <Close />
            </ElIcon>
          </ElButton>
        </div>
        <blockquote class="answer-preview__quote">
          {{ activeAnswer.answer }}
        </blockquote>
        <p
          v-for="issue in activeAnswer.factIssues"
          :key="issue.label"
          class="answer-preview__issue"
        >
          疑似参数偏差：{{ issue.label }} 官网为{{ issue.expected }}，回答写为{{
            issue.actual
          }}
        </p>
        <div
          v-if="activeAnswer.citations.length"
          class="answer-preview__citations"
        >
          <span class="answer-preview__label">引用来源</span>
          <span
            v-for="(item, index) in activeAnswer.citations"
            :key="index"
            class="citation-chip"
          >
            {{ item.official ? "官网" : "第三方" }} · {{ item.name }}
          </span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElButton, ElIcon, ElTable, ElTableColumn } from "element-plus";
import { Close } from "@element-plus/icons-vue";
import { platformColor, platformInitial } from "../utils/platformTheme.js";
import { SENTIMENT_LABELS } from "../utils/monitorConfig.js";

defineProps({
  /** 结果行，率字段由接口返回 */
  rows: { type: Array, required: true },
});

const activeAnswer = ref(null);

/** 官网引用数 */
const officialCount = (row) =>
  row.citations.filter((item) => item.official).length;
const thirdCount = (row) => row.citations.length - officialCount(row);

/** 切换原文预览 */
const openAnswer = (row) => {
  activeAnswer.value = activeAnswer.value?.answer === row.answer ? null : row;
};

/** 把接口返回的百分比格式化为展示文案。 */
const rateText = (rate) => {
  return rate === null || rate === undefined ? "—" : `${rate}%`;
};

const closeAnswer = () => {
  activeAnswer.value = null;
};
</script>

<style scoped>
:deep(th.el-table__cell) {
  background: #f7f9ff;
  color: var(--geo-text-sub);
  font-weight: 600;
}

.platform-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.platform-badge {
  display: inline-grid;
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  place-items: center;
  border-radius: 7px;
  background: var(--platform-color);
  color: #fff;
  font-size: var(--geo-font-size-base);
  font-weight: 700;
}

.platform-tag {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 8px;
  font-size: var(--geo-font-size-base);
  line-height: 18px;
  white-space: nowrap;
}

.tag--mentioned,
.tag--positive {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.tag--missing,
.tag--negative {
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}

.tag--neutral {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}

.text-muted {
  color: var(--el-text-color-secondary);
}

.answer-preview {
  overflow: hidden;
  margin-top: 12px;
  border: 1px solid var(--el-border-color-light);
  border-left: 3px solid var(--answer-accent);
  border-radius: 10px;
  background: #fff;
}

.answer-preview__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-lighter);
}

.answer-preview__close {
  flex: 0 0 auto;
  margin-left: auto;
  padding: 2px;
  color: var(--el-text-color-secondary);
}

.answer-preview__quote {
  position: relative;
  margin: 0;
  padding: 12px 14px 12px 24px;
  color: #334155;
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  white-space: pre-line;
}

.answer-preview__quote::before {
  position: absolute;
  top: 12px;
  left: 10px;
  color: var(--answer-accent);
  content: "\201C";
  font-family: Georgia, serif;
  font-size: 28px;
  line-height: 1;
  opacity: 0.55;
}

.answer-preview__issue {
  margin: 0;
  padding: 0 14px 10px 24px;
  color: var(--el-color-danger);
  font-size: var(--geo-font-size-base);
}

.answer-preview__citations {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 14px 12px 24px;
  border-top: 1px dashed var(--el-border-color-lighter);
}

.answer-preview__label {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.citation-chip {
  padding: 0 8px;
  border-radius: 8px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  line-height: 20px;
}

.answer-enter-active,
.answer-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.answer-enter-from,
.answer-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
