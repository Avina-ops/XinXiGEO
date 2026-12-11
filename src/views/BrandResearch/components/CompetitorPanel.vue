<template>
  <article
    class="competitor-card"
    :class="{ 'competitor-card--inline': inline }"
  >
    <ElTable
      :data="analysis.rows"
      size="small"
      border
      stripe
    >
      <ElTableColumn
        label="平台"
        width="120"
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
        width="140"
      />
      <ElTableColumn label="提及情况">
        <template #default="{ row }">
          <span
            class="platform-tag"
            :class="row.mentioned ? 'tag--mentioned' : 'tag--missing'"
          >
            {{ row.mentioned ? "提及品牌" : "未提及品牌" }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="引用">
        <template #default="{ row }">
          <span
            class="platform-tag"
            :class="row.cited ? 'tag--cited' : 'tag--muted'"
          >
            {{ row.cited ? "引用官网" : "未引用官网" }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="原文">
        <template #default="{ row }">
          <ElButton
            link
            type="primary"
            @click="openAnswer(row)"
            >查看</ElButton
          >
        </template>
      </ElTableColumn>
    </ElTable>

    <p
      v-if="!analysis.rows.length"
      class="empty"
    >
      本轮没有可比较的平台回答。
    </p>

    <div
      v-if="activeAnswer"
      class="answer-preview"
    >
      <strong>{{ activeAnswer.platform }} · {{ activeAnswer.source }}</strong>
      <p>{{ activeAnswer.answer }}</p>
    </div>

    <div
      v-if="analysis.findings.length"
      class="findings"
    >
      <h4>可发起优化的发现</h4>
      <div
        v-for="finding in analysis.findings"
        :key="finding.id"
        class="finding"
      >
        <span>{{ finding.text }}</span>
      </div>
    </div>
  </article>
</template>

<script setup>
import { ref } from "vue";
import { ElButton, ElTable, ElTableColumn } from "element-plus";
import {
  platformColor,
  platformInitial,
} from "../../../utils/platformTheme.js";

defineProps({
  analysis: { type: Object, required: true },
  inline: { type: Boolean, default: false },
});
defineEmits(["create-strategy", "add-competitor"]);

const activeAnswer = ref(null);

const openAnswer = (row) => {
  activeAnswer.value = activeAnswer.value?.answer === row.answer ? null : row;
};
</script>

<style scoped>
.competitor-card {
  width: 100%;
  max-width: 920px;
  padding: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  background: #fff;
}

.competitor-card--inline {
  padding: 0;
  border: 0;
  border-radius: 0;
  margin-bottom: 12px;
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
  font-size: 12px;
  font-weight: 700;
}

.platform-tag {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 8px;
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}

.tag--mentioned {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.tag--missing {
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}

.tag--cited {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

.tag--muted {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}

.answer-preview {
  margin-top: 12px;
  padding: 12px;
  border-radius: 8px;
  background: var(--el-fill-color-light);
}

.answer-preview p {
  margin: 6px 0 0;
  white-space: pre-line;
}

.findings {
  margin-top: 16px;
}

.findings h4 {
  margin: 0 0 8px;
}

.finding {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid var(--el-border-color-lighter);
}

.empty {
  color: var(--el-text-color-secondary);
}
</style>
