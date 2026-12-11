<template>
  <section
    class="results-page"
    v-loading="loading"
  >
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>{{ isDetail ? "效果复测详情" : "效果复测" }}</h1>
        <p>
          {{
            isDetail
              ? "对比优化前后的平台表现，重点查看优化后的复测结果。"
              : "按项目查看优化前后的监测表现、阶段性报告、关键词与引用趋势以及媒体覆盖汇总。"
          }}
        </p>
      </div>
      <ElButton
        v-if="isDetail"
        :icon="Back"
        @click="backToList"
      >
        返回效果复测
      </ElButton>
    </header>

    <ResultDetail
      v-if="isDetail"
      :project-id="detail.projectId"
      :strategy-id="detail.strategyId"
    />

    <template v-else>
      <p
        v-if="error"
        class="error-bar"
        role="alert"
      >
        <ElIcon>
          <WarningFilled />
        </ElIcon>
        <span>{{ error }}</span>
        <ElButton
          link
          type="primary"
          @click="load"
          >重试</ElButton
        >
      </p>

      <div
        v-if="results.length"
        class="table-card"
      >
        <ElTable
          :data="results"
          row-key="id"
          class="result-table"
        >
          <ElTableColumn
            label="项目"
            min-width="260"
          >
            <template #default="{ row }">
              <div class="cell-project">
                <strong>{{ row.brand || "未命名项目" }}</strong>
              </div>
            </template>
          </ElTableColumn>

          <ElTableColumn
            label="优化目标"
            min-width="220"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.goal }}</template>
          </ElTableColumn>

          <ElTableColumn
            label="复测状态"
            width="140"
            align="center"
          >
            <template #default="{ row }">
              <span class="result-status">{{ row.status }}</span>
            </template>
          </ElTableColumn>

          <ElTableColumn
            label="提及品牌"
            width="140"
            align="center"
          >
            <template #default="{ row }">
              <span
                v-if="row.summary.hasAfter"
                class="ratio"
              >
                <i
                  >{{ row.summary.mentionBefore }} /
                  {{ row.summary.baselineCount }}</i
                >
                <ElIcon class="ratio__arrow">
                  <Right />
                </ElIcon>
                <b>{{ row.summary.mentionAfter }}</b>
                <em>/ {{ row.summary.platformCount || 0 }}</em>
              </span>
              <span
                v-else
                class="ratio ratio--base"
              >
                <b>{{ row.summary.mentionBefore }}</b>
                <em>/ {{ row.summary.platformCount || 0 }}</em>
              </span>
            </template>
          </ElTableColumn>

          <ElTableColumn
            label="引用官网"
            width="140"
            align="center"
          >
            <template #default="{ row }">
              <span
                v-if="row.summary.hasAfter"
                class="ratio"
              >
                <i
                  >{{ row.summary.citeBefore }} /
                  {{ row.summary.baselineCount }}</i
                >
                <ElIcon class="ratio__arrow">
                  <Right />
                </ElIcon>
                <b>{{ row.summary.citeAfter }}</b>
                <em>/ {{ row.summary.platformCount || 0 }}</em>
              </span>
              <span
                v-else
                class="ratio ratio--base"
              >
                <b>{{ row.summary.citeBefore }}</b>
                <em>/ {{ row.summary.platformCount || 0 }}</em>
              </span>
            </template>
          </ElTableColumn>

          <ElTableColumn
            label="完成时间"
            width="180"
            align="center"
          >
            <template #default="{ row }">
              <span class="cell-muted">{{ row.completedAtText }}</span>
            </template>
          </ElTableColumn>

          <ElTableColumn
            label="操作"
            width="120"
            align="center"
          >
            <template #default="{ row }">
              <ElButton
                link
                type="primary"
                @click="openDetail(row)"
                >查看结果</ElButton
              >
            </template>
          </ElTableColumn>
        </ElTable>
      </div>

      <div
        v-else-if="!loading && !error"
        class="empty-state"
      >
        <ElIcon>
          <Trophy />
        </ElIcon>
        <p>暂无优化结果，执行优化计划后可在此查看。</p>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElButton, ElIcon, ElTable, ElTableColumn } from "element-plus";
import { Back, Right, Trophy, WarningFilled } from "@element-plus/icons-vue";
import { getOptimizationResults } from "../../apis/results.js";
import ResultDetail from "./components/ResultDetail.vue";

const route = useRoute();
const router = useRouter();
const results = ref([]);
const loading = ref(false);
const error = ref("");
let listRequest = 0;

const isDetail = computed(() => {
  return Boolean(route.query.project && route.query.strategy);
});

const detail = computed(() => {
  return {
    projectId: route.query.project || "",
    strategyId: route.query.strategy || "",
  };
});

const openDetail = (row) => {
  router.push({
    path: "/optimization-results",
    query: {
      project: row.projectId,
      strategy: row.strategyId,
    },
  });
};

const backToList = () => {
  router.push({ path: "/optimization-results" });
};

const load = () => {
  const id = ++listRequest;
  loading.value = true;
  error.value = "";
  return getOptimizationResults()
    .then((resData) => {
      if (id !== listRequest) return;
      if (resData.code !== 200)
        throw new Error(resData.message || "读取优化结果失败，请重试。");
      results.value = resData.data.lists;
    })
    .catch((cause) => {
      if (id === listRequest)
        error.value = cause.message || "读取优化结果失败，请重试。";
    })
    .finally(() => {
      if (id === listRequest) loading.value = false;
    });
};

onBeforeUnmount(() => {
  listRequest++;
});

onMounted(load);
</script>

<style scoped>
.results-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.page-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.page-heading-copy p {
  margin: 6px 0 0;
  color: #8a94a6;
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.error-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 10px 14px;
  border: 1px solid var(--el-color-danger-light-7);
  border-radius: 10px;
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
  font-size: var(--geo-font-size-base);
}

.table-card {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 14px;
  background: #fff;
  box-sizing: border-box;
  box-shadow:
    0 8px 28px rgb(23 43 99 / 4%),
    0 1px 3px rgb(23 43 99 / 3%);
}

.result-table :deep(.el-table__header th) {
  background: #f7f9ff;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.result-table :deep(.el-table__row td) {
  font-size: var(--geo-font-size-base);
}

.result-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.cell-project {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.cell-project strong {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.cell-muted {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.ratio {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
}

.ratio i {
  color: var(--el-text-color-secondary);
  font-style: normal;
}

.ratio b {
  color: #1e3a8a;
  font-size: var(--geo-font-size-base);
}

.ratio em {
  color: var(--el-text-color-secondary);
  font-style: normal;
}

.ratio__arrow {
  color: var(--el-text-color-placeholder);
  font-size: var(--geo-font-size-base);
}

.ratio--base b {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.result-status {
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--el-color-warning-light-9);
  color: var(--el-color-warning);
  font-size: var(--geo-font-size-base);
  line-height: 18px;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 20px;
  border: 1px dashed var(--el-border-color);
  border-radius: 14px;
  background: #fff;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.empty-state .el-icon {
  font-size: var(--geo-font-size-base);
}

.empty-state p {
  margin: 0;
}
</style>
