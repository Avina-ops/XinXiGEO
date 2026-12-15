<template>
  <!-- 效果复测详情页 -->
  <section
    class="results-page"
    v-loading="resultList.loading"
  >
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>{{ isDetail ? "效果复测详情" : "效果复测" }}</h1>
      </div>
      <ElButton
        v-if="isDetail"
        :icon="Back"
        @click="backToList"
      >
        返回效果复测
      </ElButton>
    </header>

    <!-- 效果复测详情页 -->
    <ResultDetail
      v-if="isDetail"
      :project-id="detail.projectId"
      :strategy-id="detail.strategyId"
    />

    <!-- 效果复测列表页 -->
    <template v-else>
      <ErrorBar
        v-if="resultList.error"
        :message="resultList.error"
        @retry="load"
      />

      <div
        v-if="resultList.lists.length"
        class="table-card"
      >
        <ElTable
          :data="resultList.lists"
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
            label="品牌提及率"
            width="150"
            align="center"
          >
            <template #default="{ row }">
              <span
                v-if="row.summary.hasAfter"
                class="ratio"
              >
                <i>{{ rateText(row.summary.beforeRates.brandMentionRate) }}</i>
                <ElIcon class="ratio__arrow">
                  <Right />
                </ElIcon>
                <b>{{ rateText(row.summary.afterRates.brandMentionRate) }}</b>
              </span>
              <b
                v-else
                class="ratio__single"
              >
                {{ rateText(row.summary.beforeRates.brandMentionRate) }}
              </b>
            </template>
          </ElTableColumn>

          <ElTableColumn
            label="官网引用率"
            width="150"
            align="center"
          >
            <template #default="{ row }">
              <span
                v-if="row.summary.hasAfter"
                class="ratio"
              >
                <i>{{ rateText(row.summary.beforeRates.officialCiteRate) }}</i>
                <ElIcon class="ratio__arrow">
                  <Right />
                </ElIcon>
                <b>{{ rateText(row.summary.afterRates.officialCiteRate) }}</b>
              </span>
              <b
                v-else
                class="ratio__single"
              >
                {{ rateText(row.summary.beforeRates.officialCiteRate) }}
              </b>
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
              >
                查看结果
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>

      <!-- 暂无优化结果提示 -->
      <div
        v-else-if="!resultList.loading && !resultList.error"
        class="empty-state"
      >
        <ElIcon>
          <Trophy />
        </ElIcon>
        <p>暂无优化结果，执行优化策略后可在此查看。</p>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElButton, ElIcon, ElTable, ElTableColumn } from "element-plus";
import { Back, Right, Trophy } from "@element-plus/icons-vue";
import ErrorBar from "../../components/ErrorBar.vue";
import { getOptimizationResults } from "../../apis/results.js";
import ResultDetail from "./components/ResultDetail.vue";

const route = useRoute();
const router = useRouter();

// 优化结果列表
const resultList = reactive({
  lists: [],
  loading: false,
  error: "",
});
let requestId = 0;

// 是否是详情页
const isDetail = computed(() => {
  return Boolean(route.query.project && route.query.strategy);
});

// 详情页参数
const detail = computed(() => {
  return {
    projectId: route.query.project || "",
    strategyId: route.query.strategy || "",
  };
});

// 打开详情页
const openDetail = (row) => {
  router.push({
    path: "/optimization-results",
    query: {
      project: row.projectId,
      strategy: row.strategyId,
    },
  });
};

// 返回列表页
const backToList = () => {
  router.push({ path: "/optimization-results" });
};

// 把接口返回的百分比格式化为展示文案
const rateText = (rate) => {
  return rate === null || rate === undefined ? "—" : `${rate}%`;
};

// 加载优化结果
const load = () => {
  const id = ++requestId;
  resultList.loading = true;
  resultList.error = "";
  getOptimizationResults()
    .then((response) => {
      if (id !== requestId) return;
      if (response.code === 200) resultList.lists = response.data.lists;
    })
    .catch((error) => {
      if (id === requestId) {
        resultList.error = error.message || "读取优化结果失败，请重试。";
      }
    })
    .finally(() => {
      if (id === requestId) resultList.loading = false;
    });
};

onBeforeUnmount(() => {
  requestId++;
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

.ratio__single {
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
