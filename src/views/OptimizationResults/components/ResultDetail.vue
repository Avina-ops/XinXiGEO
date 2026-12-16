<template>
  <!-- 效果复测详情页 -->
  <div
    v-loading="report.loading"
    class="result-detail"
  >
    <ErrorBar
      v-if="report.error"
      :message="report.error"
      @retry="load"
    />

    <p
      v-else-if="!report.loading && !report.data"
      class="empty-detail"
    >
      暂无对应的优化报告。
    </p>

    <template v-if="report.data">
      <!-- 效果复测详情卡片 -->
      <section class="detail-card">
        <header class="detail-head">
          <div class="detail-head__copy">
            <span class="detail-eyebrow">
              {{ report.data.status }} · 完成于
              {{ report.data.completedAtText }}
            </span>
            <h2>
              <span class="field-label">监控问句</span>
              {{ report.data.question }}
            </h2>
            <p>
              <span class="field-label">监控品牌</span>
              {{ report.data.brand }}
              <template v-if="report.data.platform">
                · {{ report.data.platform }}
              </template>
            </p>
          </div>
          <span
            v-if="report.data.summary.hasAfter"
            class="after-badge"
          >
            优化后
          </span>
        </header>

        <div
          v-if="report.data.summary.hasAfter"
          class="after-banner"
        >
          <span class="after-banner__title">
            <ElIcon>
              <CircleCheckFilled />
            </ElIcon>
            优化后复测结果
          </span>
          <div class="after-banner__metrics">
            <span>
              品牌提及率
              <strong>
                {{ rateText(report.data.summary.afterRates.brandMentionRate) }}
              </strong>
              <em :class="{ 'is-up': mentionDelta > 0 }">
                {{ deltaLabel(mentionDelta, true) }}
              </em>
            </span>
            <span>
              官网引用率
              <strong>
                {{ rateText(report.data.summary.afterRates.officialCiteRate) }}
              </strong>
              <em :class="{ 'is-up': citeDelta > 0 }">
                {{ deltaLabel(citeDelta, true) }}
              </em>
            </span>
          </div>
        </div>

        <p
          v-else
          class="section-note"
        >
          优化后的同题复测尚未完成，以下仅展示优化前的基线结果。
        </p>

        <div class="stat-grid">
          <div class="stat-card">
            <span>监测平台</span>
            <strong>{{ report.data.summary.platformCount }}</strong>
            <small v-if="report.data.summary.hasAfter">
              基线 {{ report.data.summary.baselineCount }}
            </small>
          </div>
          <div class="stat-card stat-card--after">
            <span>{{
              report.data.summary.hasAfter
                ? "品牌提及率（优化后）"
                : "基线品牌提及率"
            }}</span>
            <strong>
              {{
                rateText(
                  report.data.summary.hasAfter
                    ? report.data.summary.afterRates.brandMentionRate
                    : report.data.summary.beforeRates.brandMentionRate,
                )
              }}
            </strong>
            <small v-if="report.data.summary.hasAfter">
              优化前
              {{ rateText(report.data.summary.beforeRates.brandMentionRate) }}
            </small>
          </div>
          <div class="stat-card stat-card--after">
            <span>{{
              report.data.summary.hasAfter
                ? "官网引用率（优化后）"
                : "基线官网引用率"
            }}</span>
            <strong>
              {{
                rateText(
                  report.data.summary.hasAfter
                    ? report.data.summary.afterRates.officialCiteRate
                    : report.data.summary.beforeRates.officialCiteRate,
                )
              }}
            </strong>
            <small v-if="report.data.summary.hasAfter">
              优化前
              {{ rateText(report.data.summary.beforeRates.officialCiteRate) }}
            </small>
          </div>
          <div class="stat-card">
            <span>投放媒体</span>
            <strong>{{ report.data.summary.mediaCount }}</strong>
          </div>
        </div>
      </section>

      <!-- 阶段性报告卡片 -->
      <section class="detail-card section">
        <h3 class="section-title">
          <ElIcon>
            <Calendar />
          </ElIcon>
          阶段性报告
        </h3>
        <ElTimeline class="report-timeline">
          <ElTimelineItem
            v-for="report in report.data.reports"
            :key="report.id"
            :timestamp="report.time"
            placement="top"
          >
            <div
              :class="[
                'report-card',
                { 'report-card--after': report.badge === '复测' },
              ]"
            >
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
                <span>
                  品牌提及率 {{ rateText(report.rates.brandMentionRate) }}
                </span>
                <span>
                  官网引用率 {{ rateText(report.rates.officialCiteRate) }}
                </span>
              </p>
              <p class="report-summary">{{ report.summary }}</p>
            </div>
          </ElTimelineItem>
        </ElTimeline>
      </section>

      <!-- 优化前后同题对比卡片 -->
      <section class="detail-card section">
        <h3 class="section-title">
          <ElIcon>
            <DataAnalysis />
          </ElIcon>
          优化前后同题对比
        </h3>
        <p class="section-note">
          {{ report.data.comparison.question }} · 优化前
          {{ report.data.comparison.beforeTime }}
          <template v-if="report.data.comparison.afterTime">
            → 优化后 {{ report.data.comparison.afterTime }}</template
          >
        </p>
        <p
          v-if="!report.data.summary.hasAfter"
          class="section-note"
        >
          优化后的同题复测尚未完成，以下仅展示优化前的基线回答，复测完成后会自动补齐对比。
        </p>
        <ElTable
          ref="comparisonTable"
          :data="report.data.comparison.platforms"
          row-class-name="expandable-row"
          @row-click="(row) => comparisonTable?.toggleRowExpansion(row)"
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
                  <span class="answer-source">
                    来源：{{ row.before?.source || "暂无" }}
                  </span>
                </div>
                <div class="answer-col answer-col--after">
                  <span class="answer-label answer-label--after">
                    优化后回答
                  </span>
                  <p>
                    {{ row.after?.answer || "该平台暂无可对比的优化后回答。" }}
                  </p>
                  <span class="answer-source">
                    来源：{{ row.after?.source || "暂无" }}
                  </span>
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
                <span class="platform-chip__dot"></span>{{ row.platform }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="品牌提及率（前 → 后）"
            width="180"
            align="center"
          >
            <template #default="{ row }">
              <span class="rate-pair">
                <i>{{ rateText(row.beforeRates.brandMentionRate) }}</i>
                <ElIcon class="arrow">
                  <Right />
                </ElIcon>
                <b>{{ rateText(row.afterRates.brandMentionRate) }}</b>
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="官网引用率（前 → 后）"
            width="180"
            align="center"
          >
            <template #default="{ row }">
              <span class="rate-pair">
                <i>{{ rateText(row.beforeRates.officialCiteRate) }}</i>
                <ElIcon class="arrow">
                  <Right />
                </ElIcon>
                <b>{{ rateText(row.afterRates.officialCiteRate) }}</b>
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
                  row.brandMentionRateDelta > 0 ? 'delta delta--up' : 'delta'
                "
              >
                {{ deltaLabel(row.brandMentionRateDelta, true) }}
              </span>
            </template>
          </ElTableColumn>
        </ElTable>
        <p
          v-if="!report.data.comparison.platforms.length"
          class="section-note"
        >
          暂无可对比的平台回答。
        </p>
      </section>

      <!-- 关键词与引用趋势图表 -->
      <section class="detail-card section">
        <h3 class="section-title">
          <ElIcon>
            <TrendCharts />
          </ElIcon>
          关键词与引用趋势
        </h3>
        <div class="trend-grid">
          <div class="trend-card">
            <h4>关键词覆盖（命中回答数）</h4>
            <ul class="trend-list">
              <li
                v-for="item in report.data.keywords"
                :key="item.word"
              >
                <span class="trend-word">{{ item.word }}</span>
                <span class="trend-value">
                  <i>{{ item.before ?? "—" }}</i>
                  <ElIcon class="trend-arrow">
                    <Right />
                  </ElIcon>
                  <strong>{{ item.after ?? "—" }}</strong>
                </span>
                <span :class="['trend-delta', { 'is-up': item.delta > 0 }]">{{
                  deltaLabel(item.delta)
                }}</span>
              </li>
            </ul>
          </div>
          <div class="trend-card">
            <h4>各平台官网引用率</h4>
            <ul class="trend-list">
              <li
                v-for="item in report.data.citations"
                :key="item.platform"
              >
                <span class="trend-word">
                  <span
                    class="platform-chip"
                    :style="{
                      '--platform-color': platformColor(item.platform),
                    }"
                  >
                    <span class="platform-chip__dot"></span>
                    {{ item.platform }}
                  </span>
                </span>
                <span class="trend-value">
                  <i>{{ rateText(item.before) }}</i>
                  <ElIcon class="trend-arrow">
                    <Right />
                  </ElIcon>
                  <strong>{{ rateText(item.after) }}</strong>
                </span>
                <span :class="['trend-delta', { 'is-up': item.delta > 0 }]">{{
                  deltaLabel(item.delta, true)
                }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 媒体覆盖汇总表格 -->
      <section class="detail-card section">
        <h3 class="section-title">
          <ElIcon>
            <Promotion />
          </ElIcon>
          媒体覆盖汇总
        </h3>
        <ElTable
          v-if="report.data.media.length"
          :data="report.data.media"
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

      <!-- 操作按钮 -->
      <footer class="detail-actions">
        <ElButton @click="openStrategy">查看优化策略</ElButton>
        <ElButton
          type="primary"
          @click="openProject"
          >查看项目记录</ElButton
        >
      </footer>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElIcon,
  ElTable,
  ElTableColumn,
  ElTimeline,
  ElTimelineItem,
} from "element-plus";
import {
  Calendar,
  CircleCheckFilled,
  DataAnalysis,
  Promotion,
  Right,
  TrendCharts,
} from "@element-plus/icons-vue";
import ErrorBar from "../../../components/ErrorBar.vue";
import { getOptimizationResultDetail } from "../../../apis/results.js";
import { platformColor } from "../../../utils/platformTheme.js";

/**
 * 优化结果详情组件。
 * @param {string|number} projectId 项目 ID。
 * @param {string|number} strategyId 策略 ID。
 */
const props = defineProps({
  projectId: {
    type: [String, Number],
    default: "",
  },
  strategyId: {
    type: [String, Number],
    default: "",
  },
});

const router = useRouter();
const comparisonTable = ref(null);

// 优化结果详情
const report = reactive({
  data: null,
  loading: false,
  error: "",
});
let requestId = 0;

// 计算优化前后指标增量
const getRateDelta = (key) => {
  const summary = report.data?.summary;
  if (!summary?.hasAfter) return null;
  const before = summary.beforeRates[key];
  const after = summary.afterRates[key];
  if (before === null || after === null) return null;
  return after - before;
};
const mentionDelta = computed(() => getRateDelta("brandMentionRate"));
const citeDelta = computed(() => getRateDelta("officialCiteRate"));

/** 把接口返回的百分比格式化为展示文案。 */
const rateText = (rate) => {
  return rate === null || rate === undefined ? "—" : `${rate}%`;
};

// 加载优化结果详情
const load = () => {
  const id = ++requestId;
  report.loading = true;
  report.error = "";
  report.data = null;
  getOptimizationResultDetail({
    project_id: props.projectId,
    strategy_id: props.strategyId,
  })
    .then((response) => {
      if (id !== requestId) return;
      if (response.code === 200) report.data = response.data;
    })
    .catch((error) => {
      if (id === requestId) {
        report.error = error.message || "读取报告失败，请重试。";
      }
    })
    .finally(() => {
      if (id === requestId) report.loading = false;
    });
};

// 格式化增量，百分点带 pt 后缀
const deltaLabel = (value, asPoints = false) => {
  if (value === null || value === undefined) return "—";
  const unit = asPoints ? "pt" : "";
  return value > 0 ? `+${value}${unit}` : `${value}${unit}`;
};

// 跳转到当前结果对应的优化策略详情
const openStrategy = () => {
  if (!report.data) return;
  router.push({
    path: "/optimization",
    query: {
      project: report.data.projectId,
      strategy: report.data.strategyId,
    },
  });
};

// 跳转到当前结果对应的项目记录
const openProject = () => {
  if (!report.data) return;
  router.push({
    path: "/projects",
    query: { project: report.data.projectId },
  });
};

onBeforeUnmount(() => {
  requestId++;
});

// 路由参数变化时重新加载报告。
watch(() => [props.projectId, props.strategyId], load, { immediate: true });
</script>

<style scoped>
.detail-table :deep(.expandable-row) {
  cursor: pointer;
}

.result-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.empty-detail {
  margin: 0;
  padding: 40px 20px;
  border: 1px dashed var(--el-border-color);
  border-radius: 14px;
  background: #fff;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  text-align: center;
}

.detail-card {
  padding: 18px 20px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 14px;
  background: #fff;
  box-sizing: border-box;
  box-shadow:
    0 8px 28px rgb(23 43 99 / 4%),
    0 1px 3px rgb(23 43 99 / 3%);
}

.detail-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.detail-head__copy {
  min-width: 0;
}

.detail-eyebrow {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.detail-head__copy h2 {
  margin: 4px 0 0;
  color: #1e293b;
  font-size: var(--geo-font-size-title);
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.detail-head__copy p {
  margin: 6px 0 0;
  color: #8a94a6;
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.field-label {
  display: inline-block;
  margin-right: 6px;
  padding: 0 8px;
  border-radius: 6px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 500;
  vertical-align: middle;
}

.after-badge {
  flex: 0 0 auto;
  padding: 2px 12px;
  border-radius: 999px;
  background: var(--el-color-success);
  color: #fff;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 22px;
}

.after-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 16px;
  border: 1px solid var(--el-color-success-light-7);
  border-radius: 12px;
  background: linear-gradient(
    120deg,
    var(--el-color-success-light-9),
    #f7fffb 70%
  );
}

.after-banner__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--el-color-success-dark-2);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.after-banner__metrics {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
}

.after-banner__metrics span {
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
}

.after-banner__metrics strong {
  margin-left: 4px;
  color: var(--el-color-success-dark-2);
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.after-banner__metrics i {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-style: normal;
  font-weight: 400;
}

.after-banner__metrics em {
  margin-left: 4px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-style: normal;
}

.after-banner__metrics em.is-up {
  color: var(--el-color-success);
  font-weight: 600;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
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

.stat-card--after {
  border-color: var(--el-color-success-light-7);
  background: #f4fcf8;
}

.stat-card span {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.stat-card strong {
  color: #1e3a8a;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}

.stat-card--after strong {
  color: var(--el-color-success-dark-2);
}

.stat-card i {
  margin-left: 2px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-style: normal;
  font-weight: 400;
}

.stat-card small {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.section {
  display: flex;
  flex-direction: column;
  gap: 10px;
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

.report-card--after {
  border-color: var(--el-color-success-light-7);
  background: #f4fcf8;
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

.report-card--after .report-head strong {
  color: var(--el-color-success-dark-2);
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

.result-status {
  padding: 0 6px;
  border-radius: 6px;
  background: var(--el-color-warning-light-9);
  color: var(--el-color-warning);
  font-size: var(--geo-font-size-base);
  line-height: 18px;
}

.report-card--after .result-status {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success-dark-2);
}

.detail-table :deep(.el-table__header th) {
  background: #f7f9ff;
  color: var(--el-text-color-secondary);
  font-weight: 500;
}

.detail-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.rate-pair {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--geo-font-size-base);
  font-variant-numeric: tabular-nums;
}

.rate-pair i {
  color: var(--el-text-color-secondary);
  font-style: normal;
}

.rate-pair b {
  color: var(--el-color-success-dark-2);
  font-weight: 600;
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

.answer-col--after {
  border: 1px solid var(--el-color-success-light-7);
  background: #f4fcf8;
}

.answer-label {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.answer-label--after {
  color: var(--el-color-success-dark-2);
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
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
  font-variant-numeric: tabular-nums;
}

.trend-value i {
  color: var(--el-text-color-secondary);
  font-style: normal;
}

.trend-value strong {
  color: var(--el-color-success-dark-2);
  font-weight: 700;
}

.trend-arrow {
  color: var(--el-text-color-placeholder);
  font-size: var(--geo-font-size-base);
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

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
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
