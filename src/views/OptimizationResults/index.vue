<template>
  <section
    class="results-page"
    v-loading="loading"
  >
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>效果复测</h1>
        <p>
          按项目查看优化前后的监测表现、阶段性报告、关键词与引用趋势以及媒体覆盖汇总。
        </p>
      </div>
    </header>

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
              <strong>{{ row.question }}</strong>
              <span>{{ row.brand }}</span>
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

    <ElDrawer
      v-model="drawerVisible"
      size="min(900px, 100%)"
      :with-header="false"
      class="result-drawer"
      title="优化结果详情"
    >
      <p
        v-if="detailLoading"
        role="status"
      >
        正在加载优化报告…
      </p>
      <p
        v-else-if="detailError"
        class="error-bar"
        role="alert"
      >
        {{ detailError }}
        <ElButton
          link
          @click="openDetail(selectedRow)"
        >
          重试
        </ElButton>
      </p>
      <p
        v-else-if="!current"
        class="section-note"
      >
        暂无对应的优化报告。
      </p>
      <div
        v-if="current"
        class="drawer-body"
      >
        <header class="drawer-head">
          <div class="drawer-head__copy">
            <h2>{{ current.question }}</h2>
            <p>
              {{ current.brand }}
              <template v-if="current.platform">
                · {{ current.platform }}</template
              >
              · 完成于 {{ current.completedAtText }}
            </p>
          </div>
          <ElButton
            text
            circle
            aria-label="关闭"
            @click="drawerVisible = false"
          >
            <ElIcon>
              <Close />
            </ElIcon>
          </ElButton>
        </header>

        <div class="stat-grid">
          <div class="stat-card">
            <span>监测平台</span>
            <strong>{{ current.summary.platformCount }}</strong>
          </div>
          <div class="stat-card">
            <span>{{
              current.summary.hasAfter ? "提及品牌" : "基线提及品牌"
            }}</span>
            <strong v-if="current.summary.hasAfter">
              {{ current.summary.mentionAfter
              }}<i>/{{ current.summary.platformCount }}</i>
            </strong>
            <strong v-else
              >{{ current.summary.mentionBefore
              }}<i>/{{ current.summary.platformCount }}</i></strong
            >
          </div>
          <div class="stat-card">
            <span>{{
              current.summary.hasAfter ? "引用官网" : "基线引用官网"
            }}</span>
            <strong v-if="current.summary.hasAfter">
              {{ current.summary.citeAfter
              }}<i>/{{ current.summary.platformCount }}</i>
            </strong>
            <strong v-else
              >{{ current.summary.citeBefore
              }}<i>/{{ current.summary.platformCount }}</i></strong
            >
          </div>
          <div class="stat-card">
            <span>投放媒体</span>
            <strong>{{ current.summary.mediaCount }}</strong>
          </div>
        </div>

        <section class="section">
          <h3 class="section-title">
            <ElIcon>
              <Calendar />
            </ElIcon>
            阶段性报告
          </h3>
          <ElTimeline class="report-timeline">
            <ElTimelineItem
              v-for="report in current.reports"
              :key="report.id"
              :timestamp="report.time"
              placement="top"
            >
              <div class="report-card">
                <div class="report-head">
                  <strong>{{ report.label }}</strong>
                  <span class="result-status">{{ report.badge }}</span>
                </div>
                <p
                  v-if="report.question"
                  class="report-question"
                >
                  监测问题：{{ report.question }}
                </p>
                <p
                  v-if="report.platformCount"
                  class="report-metrics"
                >
                  <span>平台 {{ report.platformCount }}</span>
                  <span>提及 {{ report.mentioned }}</span>
                  <span>引用 {{ report.cited }}</span>
                </p>
                <p class="report-summary">{{ report.summary }}</p>
              </div>
            </ElTimelineItem>
          </ElTimeline>
        </section>

        <section class="section">
          <h3 class="section-title">
            <ElIcon>
              <DataAnalysis />
            </ElIcon>
            优化前后同题对比
          </h3>
          <p class="section-note">
            {{ current.comparison.question }} · 优化前
            {{ current.comparison.beforeTime }}
            <template v-if="current.comparison.afterTime">
              → 优化后 {{ current.comparison.afterTime }}</template
            >
          </p>
          <p
            v-if="!current.summary.hasAfter"
            class="section-note"
          >
            优化后的同题复测尚未完成，以下仅展示优化前的基线回答，复测完成后会自动补齐对比。
          </p>
          <ElTable
            :data="current.comparison.platforms"
            size="small"
            class="detail-table"
          >
            <ElTableColumn type="expand">
              <template #default="{ row }">
                <div class="answer-grid">
                  <div class="answer-col">
                    <span class="answer-label">优化前回答</span>
                    <p>
                      {{ row.before?.answer || "该平台暂无优化前的有效回答。" }}
                    </p>
                    <span class="answer-source"
                      >来源：{{ row.before?.source || "暂无" }}</span
                    >
                  </div>
                  <div class="answer-col">
                    <span class="answer-label">优化后回答</span>
                    <p>
                      {{
                        row.after?.answer || "该平台暂无可对比的优化后回答。"
                      }}
                    </p>
                    <span class="answer-source"
                      >来源：{{ row.after?.source || "暂无" }}</span
                    >
                  </div>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="平台"
              min-width="130"
            >
              <template #default="{ row }">
                <span
                  class="platform-chip"
                  :style="{ '--platform-color': platformColor(row.platform) }"
                >
                  <i></i>{{ row.platform }}
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="提及品牌"
              width="170"
              align="center"
            >
              <template #default="{ row }">
                <span
                  :class="[
                    'flag',
                    row.before?.mentioned ? 'flag--on' : 'flag--off',
                  ]"
                >
                  {{
                    row.before
                      ? row.before.mentioned
                        ? "提及"
                        : "未提及"
                      : "—"
                  }}
                </span>
                <ElIcon class="arrow">
                  <Right />
                </ElIcon>
                <span
                  :class="[
                    'flag',
                    row.after
                      ? row.after.mentioned
                        ? 'flag--on'
                        : 'flag--off'
                      : 'flag--none',
                  ]"
                >
                  {{
                    row.after ? (row.after.mentioned ? "提及" : "未提及") : "—"
                  }}
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="引用官网"
              width="170"
              align="center"
            >
              <template #default="{ row }">
                <span
                  :class="[
                    'flag',
                    row.before?.cited ? 'flag--on' : 'flag--off',
                  ]"
                >
                  {{
                    row.before ? (row.before.cited ? "引用" : "未引用") : "—"
                  }}
                </span>
                <ElIcon class="arrow">
                  <Right />
                </ElIcon>
                <span
                  :class="[
                    'flag',
                    row.after
                      ? row.after.cited
                        ? 'flag--on'
                        : 'flag--off'
                      : 'flag--none',
                  ]"
                >
                  {{ row.after ? (row.after.cited ? "引用" : "未引用") : "—" }}
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="变化"
              width="110"
              align="center"
            >
              <template #default="{ row }">
                <span
                  :class="
                    row.mentionedDelta + row.citedDelta > 0
                      ? 'delta delta--up'
                      : 'delta'
                  "
                >
                  {{ deltaText(row) }}
                </span>
              </template>
            </ElTableColumn>
          </ElTable>
          <p
            v-if="!current.comparison.platforms.length"
            class="section-note"
          >
            暂无可对比的平台回答。
          </p>
        </section>

        <section class="section">
          <h3 class="section-title">
            <ElIcon>
              <TrendCharts />
            </ElIcon>
            关键词与引用趋势
          </h3>
          <div class="trend-grid">
            <div class="trend-card">
              <h4>关键词覆盖（命中平台数）</h4>
              <ul class="trend-list">
                <li
                  v-for="item in current.keywords"
                  :key="item.word"
                >
                  <span class="trend-word">{{ item.word }}</span>
                  <span class="trend-value"
                    >{{ item.before ?? "—" }} → {{ item.after ?? "—" }}</span
                  >
                  <span :class="['trend-delta', { 'is-up': item.delta > 0 }]">{{
                    deltaLabel(item.delta)
                  }}</span>
                </li>
              </ul>
            </div>
            <div class="trend-card">
              <h4>各平台回答引用官网次数</h4>
              <ul class="trend-list">
                <li
                  v-for="item in current.citations"
                  :key="item.platform"
                >
                  <span class="trend-word">{{ item.platform }}</span>
                  <span class="trend-value"
                    >{{ item.before ?? "—" }} → {{ item.after ?? "—" }}</span
                  >
                  <span :class="['trend-delta', { 'is-up': item.delta > 0 }]">{{
                    deltaLabel(item.delta)
                  }}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section class="section">
          <h3 class="section-title">
            <ElIcon>
              <Promotion />
            </ElIcon>
            媒体覆盖汇总
          </h3>
          <ElTable
            v-if="current.media.length"
            :data="current.media"
            size="small"
            class="detail-table"
          >
            <ElTableColumn
              prop="name"
              label="媒体"
              min-width="120"
            />
            <ElTableColumn
              prop="type"
              label="类型"
              width="120"
              align="center"
            />
            <ElTableColumn
              prop="time"
              label="投放时间"
              width="180"
              align="center"
            />
          </ElTable>
          <p
            v-else
            class="section-note"
          >
            暂无投放记录，完成媒体投放后可查看覆盖汇总。
          </p>
        </section>

        <footer class="drawer-actions">
          <ElButton @click="openStrategy">查看优化策略</ElButton>
          <ElButton
            type="primary"
            @click="openProject"
            >查看项目记录</ElButton
          >
        </footer>
      </div>
    </ElDrawer>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElDrawer,
  ElIcon,
  ElTable,
  ElTableColumn,
  ElTimeline,
  ElTimelineItem,
} from "element-plus";
import {
  Calendar,
  Close,
  DataAnalysis,
  Promotion,
  Right,
  TrendCharts,
  Trophy,
  WarningFilled,
} from "@element-plus/icons-vue";
import {
  getOptimizationResults,
  getOptimizationResultDetail,
} from "../../apis/results.js";
import { platformColor } from "../../utils/platformTheme.js";

const router = useRouter();
const results = ref([]);
const loading = ref(false);
const error = ref("");
const drawerVisible = ref(false);
const current = ref(null);

const detailLoading = ref(false);
const detailError = ref("");
let selectedRow;
let detailRequest = 0;
let listRequest = 0;

const openDetail = (row) => {
  selectedRow = row;
  const id = ++detailRequest;
  drawerVisible.value = true;
  current.value = null;
  detailError.value = "";
  detailLoading.value = true;
  return getOptimizationResultDetail({
    project_id: row.projectId,
    strategy_id: row.strategyId,
  })
    .then((resData) => {
      if (id !== detailRequest) return;
      if (resData.code !== 200)
        throw new Error(resData.message || "读取报告失败，请重试。");
      current.value = resData.data;
    })
    .catch((cause) => {
      if (id === detailRequest)
        detailError.value = cause.message || "读取报告失败，请重试。";
    })
    .finally(() => {
      if (id === detailRequest) detailLoading.value = false;
    });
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
  detailRequest++;
});

/**
 * 计算单行对比的提升项文案。
 * @param {Object} row 对比行。
 * @returns {string} 变化文案。
 */
const deltaText = (row) => {
  if (!row.before || !row.after) return "—";
  const value = row.mentionedDelta + row.citedDelta;
  if (value > 0) return `+${value} 项`;
  if (value < 0) return `${value} 项`;
  return "无变化";
};

/**
 * 格式化趋势增量。
 * @param {number} value 增量值。
 * @returns {string} 展示文案。
 */
const deltaLabel = (value) => {
  return value == null ? "—" : value > 0 ? `+${value}` : String(value);
};

/**
 * 跳转到当前结果对应的优化计划详情。
 * @returns {void}
 */
const openStrategy = () => {
  if (!current.value) return;
  drawerVisible.value = false;
  router.push({
    path: "/optimization",
    query: {
      project: current.value.projectId,
      strategy: current.value.strategyId,
    },
  });
};

/**
 * 跳转到当前结果对应的项目记录。
 * @returns {void}
 */
const openProject = () => {
  if (!current.value) return;
  drawerVisible.value = false;
  router.push({
    path: "/projects",
    query: { project: current.value.projectId },
  });
};

onMounted(load);
</script>

<style scoped>
.results-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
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

.cell-project span,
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

.section-note--sim {
  padding: 8px 10px;
  border: 1px dashed var(--el-color-warning-light-5);
  border-radius: 8px;
  background: var(--el-color-warning-light-9);
  color: var(--el-color-warning);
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

.drawer-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 4px 4px 12px;
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.drawer-head__copy {
  min-width: 0;
}

.drawer-head__copy h2 {
  margin: 0;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.drawer-head__copy p {
  margin: 6px 0 0;
  color: #8a94a6;
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  border: 1px solid #e8eefb;
  border-radius: 10px;
  background: #f7f9ff;
}

.stat-card span {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.stat-card strong {
  color: #1e3a8a;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 1.3;
}

.stat-card i {
  margin-left: 2px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-style: normal;
  font-weight: 400;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px dashed var(--el-border-color-lighter);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.section-title .el-icon {
  color: var(--el-color-primary);
}

.section-note {
  margin: 0;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.report-timeline {
  padding-left: 4px;
}

.report-timeline :deep(.el-timeline-item__timestamp) {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.report-card {
  padding: 12px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fbfcfe;
}

.report-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.report-head strong {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.report-question {
  margin: 6px 0 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  overflow-wrap: anywhere;
}

.report-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 8px 0 0;
}

.report-metrics span {
  padding: 1px 8px;
  border-radius: 8px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
  line-height: 20px;
}

.report-summary {
  margin: 8px 0 0;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.detail-table :deep(.el-table__header th) {
  background: #f7f9ff;
  color: var(--el-text-color-secondary);
  font-weight: 500;
}

.detail-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.platform-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border: 1px solid var(--platform-color);
  border-radius: 10px;
  color: var(--platform-color);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 20px;
}

.platform-chip i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--platform-color);
}

.flag {
  display: inline-block;
  padding: 0 7px;
  border-radius: 7px;
  font-size: var(--geo-font-size-base);
  line-height: 20px;
}

.flag--on {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.flag--off {
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}

.flag--none {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}

.arrow {
  margin: 0 4px;
  color: var(--el-text-color-placeholder);
  font-size: var(--geo-font-size-base);
  vertical-align: middle;
}

.delta {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.delta--up {
  color: var(--el-color-success);
  font-weight: 600;
}

.answer-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 6px 12px 10px;
}

.answer-col {
  padding: 10px 12px;
  border-radius: 10px;
  background: #f7f9ff;
}

.answer-label {
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.answer-col p {
  margin: 6px 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.answer-source {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  overflow-wrap: anywhere;
}

.trend-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.trend-card {
  padding: 12px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fbfcfe;
}

.trend-card h4 {
  margin: 0 0 8px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.trend-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.trend-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--geo-font-size-base);
}

.trend-word {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--el-text-color-regular);
  overflow-wrap: anywhere;
}

.trend-value {
  flex: 0 0 auto;
  color: var(--el-text-color-primary);
  font-variant-numeric: tabular-nums;
}

.trend-delta {
  flex: 0 0 34px;
  text-align: right;
  color: var(--el-text-color-placeholder);
  font-size: var(--geo-font-size-base);
}

.trend-delta.is-up {
  color: var(--el-color-success);
  font-weight: 600;
}

.drawer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
}

@media (max-width: 900px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .trend-grid,
  .answer-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
