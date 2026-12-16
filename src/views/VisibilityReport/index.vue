<template>
  <p
    v-if="loading"
    role="status"
  >
    正在加载报告…
  </p>
  <ErrorBar
    v-else-if="error"
    :message="error"
    @retry="load"
  />
  <article
    v-else-if="report"
    :key="route.params.reportId"
    ref="root"
    class="report"
  >
    <header>
      <div>
        <h1>AI 可见性诊断报告 —— {{ report.brand }}</h1>
      </div>
      <ElButton
        :icon="Back"
        @click="$router.push('/projects')"
      >
        返回报告列表
      </ElButton>
    </header>

    <nav
      ref="reportNav"
      aria-label="报告导览"
    >
      <span class="nav-date">
        <ElIcon class="nav-date__icon">
          <Calendar />
        </ElIcon>
        <span class="nav-date__label">报告日期</span>
        <strong class="nav-date__value">{{ report.date }}</strong>
      </span>
      <b>报告导览</b>
      <ElButton
        v-for="(label, i) in navigation"
        :key="label"
        class="nav-link"
        :aria-current="activeIndex === i ? 'location' : undefined"
        link
        type="primary"
        @click="goToSection(i)"
      >
        {{ label }}
      </ElButton>
      <ElButton
        class="replies-button"
        type="primary"
        plain
        @click="showReplies()"
      >
        回复明细
      </ElButton>
      <ElButton
        type="primary"
        :icon="Download"
        :loading="exporting"
        @click="exportReport"
      >
        导出 HTML
      </ElButton>
    </nav>

    <section>
      <h2>
        <ElIcon><DataAnalysis /></ElIcon> 整体表现总览
        <ElTooltip
          :content="sectionTips.overview"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <div class="scope">
        <span>研究范围 · {{ report.platforms.length }} 个 AI 平台</span>
        <span>{{ report.platforms.join("、") }}</span>
        <span>{{ report.questionCount }} 条提问词</span>
        <span>每题每平台采样 {{ report.sampleCount }} 轮</span>
        <ElButton
          link
          type="primary"
          @click="showReplies()"
        >
          查看 {{ report.responseCount }} 条回复 →
        </ElButton>
      </div>
      <h3>评分构成与驱动指标</h3>
      <div class="scores">
        <div class="total">
          <div class="total__head">
            <span>综合总分</span>
            <strong>{{ report.score }} <small>/ 100</small></strong>
          </div>
        </div>
        <div
          v-for="block in scoreBlocks"
          :key="block.key"
          class="dimension-card"
        >
          <div class="dimension-card__head">
            <span class="dimension-card__label">
              {{ block.scoreLabel }}
              <ElTooltip
                :content="sectionTips[block.key]"
                placement="top"
                width="280"
              >
                <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
            <span
              class="dimension-card__badge"
              :style="{
                background: dimensionTheme[block.key].badgeBg,
                color: dimensionTheme[block.key].badgeColor,
              }"
            >
              <ElIcon><component :is="icons[block.key]" /></ElIcon>
            </span>
          </div>
          <div
            class="dimension-card__score"
            :style="{ color: dimensionTheme[block.key].score }"
          >
            {{ block.score }} <small>/ 100</small>
          </div>
          <div
            v-for="(label, i) in block.labels"
            :key="label"
            class="dim-metric"
          >
            <div class="dim-metric__row">
              <span>
                {{ label }}
                <em>{{ block.rules[i] }}</em>
              </span>
              <b :style="{ color: metricTone(block.key, label) }">
                {{ block.metrics[i] }}
              </b>
            </div>
            <div class="dim-metric__bar">
              <span
                :style="{
                  width: metricPercent(block.metrics[i]) + '%',
                  background: metricTone(block.key, label),
                }"
              ></span>
            </div>
          </div>
          <div
            v-if="dimensionTheme[block.key].shortfall"
            class="dimension-card__shortfall"
          >
            {{ shortfallOf(block) }}
          </div>
        </div>
      </div>
      <ScoreTrend
        v-if="report.trend"
        :trend="report.trend"
        data-chart="overview"
      />
    </section>

    <section
      v-for="block in blocks"
      :key="block.key"
    >
      <h2>
        <ElIcon><component :is="icons[block.key]" /></ElIcon>
        {{ block.name }}
        <ElTooltip
          :content="sectionTips[block.key]"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
        <span
          v-if="block.weightSummary"
          class="weight-summary"
          >{{ block.weightSummary }}</span
        >
      </h2>
      <div
        v-if="block.key === 'quality'"
        class="quality-metrics"
      >
        <div class="quality-card quality-card--total">
          <div class="quality-card__head">
            <span>{{ block.scoreLabel }}</span>
            <em
              v-if="block.riskTag"
              class="risk-tag"
              >{{ block.riskTag }}</em
            >
          </div>
          <div class="quality-card__score">
            <b>{{ block.score }}</b> <small>/ 100</small>
          </div>
          <p
            v-if="block.riskHint"
            class="risk-hint"
          >
            <ElIcon><WarningFilled /></ElIcon>{{ block.riskHint }}
          </p>
        </div>
        <div
          v-for="(label, i) in block.labels"
          :key="label"
          class="quality-card"
        >
          <div class="quality-card__head">
            <span>{{ label }}</span>
            <small>{{ block.rules[i] }}</small>
          </div>
          <div class="quality-card__score">
            <b :class="i === 0 ? 'score--red' : 'score--blue'">{{
              block.metrics[i]
            }}</b>
            <small>/ 100</small>
          </div>
          <ElProgress
            :percentage="parseFloat(block.metrics[i])"
            :show-text="false"
            :color="i === 0 ? '#e5484d' : '#2f6bff'"
            :stroke-width="8"
          />
          <p
            v-if="block.metricHints?.[i]"
            class="quality-card__hint"
          >
            {{ block.metricHints[i] }}
          </p>
        </div>
      </div>
      <div
        v-else
        class="metrics"
      >
        <div class="dimension-score">
          {{ block.scoreLabel }}
          <div>
            <b>{{ block.score }}</b> / 100
          </div>
        </div>
        <div
          v-for="(label, i) in block.labels"
          :key="label"
        >
          <div class="metric">
            {{ label }}
            <b>{{ block.metrics[i] }}</b>
          </div>
          <small>{{ block.rules[i] }}</small>
          <ElProgress
            :percentage="parseFloat(block.metrics[i])"
            :show-text="false"
            :color="block.key === 'sentiment' ? colors[i] : '#4275f5'"
          />
        </div>
      </div>
      <template v-if="block.ranks.length">
        <h3>
          {{ block.key === "exposure" ? "品牌曝光分榜单" : "品牌情感对比" }}
        </h3>
        <RankTable
          :labels="block.rankLabels"
          :target="report.brand"
          :rows="block.ranks"
        />
      </template>
      <ScoreTrend
        v-if="block.trend"
        :trend="block.trend"
        :data-chart="block.key"
      />
      <h3>{{ block.heading }}</h3>
      <div class="low-list">
        <button
          v-for="item in block.lows"
          :key="item.platform + item.num"
          @click="showReplies(item)"
        >
          <span
            >Q{{ String(item.num).padStart(3, "0") }}　{{ item.platform }}</span
          >
          <b>{{ item.points }} 分</b>
          <span class="question">{{ item.text }}</span>
          <span class="link">查看回复 →</span>
        </button>
      </div>
      <p
        v-if="block.advice?.trim()"
        class="advice"
      >
        <b>行动建议　</b>{{ block.advice }}
      </p>
    </section>

    <section>
      <h2>
        <ElIcon><Link /></ElIcon> 引用源分析
        <ElTooltip
          :content="sectionTips.citation"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>

      <div v-if="citations.overview">
        <h3>综合引用Top{{ citations.overview.rows.length }}</h3>
      </div>
      <RankTable
        :labels="['引用站点', '域名', '次数', '占比']"
        :rows="citations.overview?.rows ?? []"
      />
      <h3>各平台明细</h3>
      <ElRadioGroup
        v-if="selected"
        class="platform-tabs"
        :model-value="selected.platform"
        @change="platform = $event"
      >
        <ElRadioButton
          v-for="source in citations.details"
          :key="source.platform"
          :value="source.platform"
        >
          {{ source.platform }}
        </ElRadioButton>
      </ElRadioGroup>
      <p v-else>暂无平台明细</p>
      <template v-if="selected?.summary">
        <RankTable
          :labels="['引用站点', '域名', '次数', '占比']"
          :rows="selected.summary.rows"
        />
      </template>
    </section>

    <section>
      <h2>
        <ElIcon><Connection /></ElIcon> 直接引用分析
        <ElTooltip
          :content="directCitationDefinition"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <p><b>引用缺口</b>　{{ citationGapNote }}</p>
      <p v-if="!report.direct?.length">暂无直接引用数据</p>
      <div
        v-for="direct in report.direct"
        :key="direct.platform"
      >
        <h3>{{ direct.platform }}</h3>
        <div class="scope">
          <span>可识别 {{ direct.available }} 条回复</span>
          <span>提及{{ report.brand }} {{ direct.mentions }} 条</span>
          <span>含直接引用的回答 {{ direct.answers }} 条</span>
          <b>直接引用 {{ direct.total }} 次</b>
        </div>
        <RankTable
          :labels="['站点', '域名', '平台引用', '品牌引用', '引用差值']"
          :rows="direct.rows"
        />
      </div>
    </section>

    <section>
      <h2>
        <ElIcon><ShoppingBag /></ElIcon> 商品卡分析
        <ElTooltip
          :content="sectionTips.card"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <b v-if="report.cardStatus">{{ report.cardStatus }}</b>
      <p v-if="report.cardNote">{{ report.cardNote }}</p>
    </section>
  </article>
</template>

<script setup>
import {
  visibilityNavigation,
  visibilitySections,
} from "../../stores/modules/visibilityNavigation.js";
import { useReportNavigation } from "../../hooks/useReportNavigation.js";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  ElButton,
  ElIcon,
  ElMessage,
  ElProgress,
  ElRadioButton,
  ElRadioGroup,
  ElTooltip,
} from "element-plus";
import {
  Back,
  Calendar,
  Connection,
  DataAnalysis,
  DocumentChecked,
  Download,
  Histogram,
  Link,
  PieChart,
  QuestionFilled,
  ShoppingBag,
  WarningFilled,
} from "@element-plus/icons-vue";
import {
  onBeforeRouteLeave,
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
} from "vue-router";
import ErrorBar from "../../components/ErrorBar.vue";
import { getVisibilityReport } from "../../apis/reports.js";
import ScoreTrend from "./ScoreTrend.vue";
import {
  citationGapNote,
  directCitationDefinition,
  groupReportCitations,
} from "../../utils/reportCitations.js";
import RankTable from "./RankTable.vue";
import { multiTags } from "../../stores/modules/tags.js";

const route = useRoute();
const router = useRouter();
const report = ref(null);
const loading = ref(false);
const error = ref("");
let requestId = 0;

const load = async () => {
  const id = ++requestId;
  loading.value = true;
  error.value = "";
  try {
    const response = await getVisibilityReport(route.params.reportId);
    if (id !== requestId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未获取到报告数据。");
    }
    report.value = response.data;
  } catch (reason) {
    if (id !== requestId) return;
    report.value = null;
    error.value = reason?.message || "报告加载失败，请重试。";
  } finally {
    if (id === requestId) {
      loading.value = false;
      // 等待榜单表格完成首轮布局，避免靠近页尾的位置被截断。
      await nextTick();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const wrap = root.value?.closest(".el-scrollbar__wrap");
      if (wrap && id === requestId) {
        const index = sections.value.findIndex(
          (item) => "#" + item.key === route.hash,
        );
        if (index >= 0) goToSection(index);
        else wrap.scrollTop = currentTag()?.reportView?.scrollTop ?? 0;
      }
    }
  }
};

onBeforeUnmount(() => {
  requestId++;
  visibilityNavigation.value = null;
});

const blocks = computed(() => report.value?.blocks || []);
const scoreBlockOrder = ["exposure", "sentiment", "quality"];
const scoreBlocks = computed(() =>
  [...blocks.value].sort(
    (a, b) => scoreBlockOrder.indexOf(a.key) - scoreBlockOrder.indexOf(b.key),
  ),
);
const citations = computed(() => groupReportCitations(report.value));
const root = ref(null);
const sections = computed(() => visibilitySections(report.value?.blocks));
const navigation = computed(() => sections.value.map((item) => item.name));
const { reportNav, activeIndex, goToSection } = useReportNavigation(() =>
  Array.from(root.value?.querySelectorAll(":scope > section") ?? []),
);
visibilityNavigation.value = {
  sections,
  activeIndex,
  goToSection,
};

const platform = ref("");
const selected = computed(
  () =>
    citations.value.details.find((item) => item.platform === platform.value) ||
    citations.value.details[0],
);
const colors = ["#1da789", "#8296ba", "#e97756"];
const icons = {
  quality: DocumentChecked,
  exposure: Histogram,
  sentiment: PieChart,
};
const dimensionTheme = {
  exposure: {
    score: "#2e63e0",
    badgeBg: "#eaf1ff",
    badgeColor: "#4f7ff5",
  },
  sentiment: {
    score: "#e8703a",
    badgeBg: "#fff2e8",
    badgeColor: "#e8703a",
  },
  quality: {
    score: "#e34f4f",
    badgeBg: "#ffeded",
    badgeColor: "#e34f4f",
    shortfall: true,
  },
};
const metricTone = (key, label) => {
  const tones = {
    exposure: "#2e63e0",
    sentiment: label.includes("正向")
      ? "#2eb872"
      : label.includes("负向")
        ? "#e34f4f"
        : "#9aa4b2",
    quality: label.includes("准确") ? "#e34f4f" : "#2e63e0",
  };
  return tones[key] || "#2e63e0";
};
const metricPercent = (value) => {
  const num = parseFloat(value);
  return Number.isFinite(num) ? Math.min(100, Math.max(0, num)) : 0;
};
const shortfallOf = (block) => {
  let minIndex = 0;
  block.metrics.forEach((value, i) => {
    if (metricPercent(value) < metricPercent(block.metrics[minIndex])) {
      minIndex = i;
    }
  });
  const label = block.labels[minIndex].replace("分", "");
  return `主要短板：${label}仅 ${block.metrics[minIndex]} 分，是拉低总分的核心项`;
};
const sectionTips = {
  overview: "综合总分反映品牌在所选 AI 平台上的整体表现。",
  quality: "评估 AI 回答中品牌信息的准确性和时效性。",
  exposure:
    "提及率表示提到品牌的回答占比。Top1 率和 Top3 率分别表示品牌排在首位和前三位的回答占比，不等同于主动推荐率。",
  sentiment: "展示 AI 提及品牌时，正向、中性和负向评价各自的占比。",
  citation: "统计 AI 回答引用各站点的次数及其占比。",
  card: "统计 AI 回答中展示商品卡的情况。",
};
const showReplies = (item) => {
  router.push({
    name: "visibilityReplies",
    params: { reportId: route.params.reportId },
    query: item
      ? {
          keyword: item.text,
          platform: item.platform,
        }
      : {},
  });
};

// 状态随报告标签关闭而释放。
const currentTag = () => multiTags.value.find((tag) => tag.path === route.path);
const saveReportView = () => {
  const tag = currentTag();
  const wrap = root.value?.closest(".el-scrollbar__wrap");
  if (!tag || !wrap) return;
  tag.reportView = {
    platform: platform.value,
    scrollTop: wrap.scrollTop,
  };
};

onBeforeRouteLeave(saveReportView);
onBeforeRouteUpdate(saveReportView);

const exporting = ref(false);
const exportReport = async () => {
  if (exporting.value || !report.value) return;
  exporting.value = true;
  try {
    const { downloadVisibilityReport } =
      await import("../../utils/downloadVisibilityReport.js");
    downloadVisibilityReport(report.value, root.value);
  } catch {
    ElMessage.error("报告导出失败，请重试。");
  } finally {
    exporting.value = false;
  }
};

watch(
  () => route.params.reportId,
  () => {
    platform.value = currentTag()?.reportView?.platform ?? "";
    load();
  },
  { immediate: true },
);
</script>

<style scoped>
.report {
  overflow-anchor: none;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  color: #213753;
}

nav,
header,
.scope,
.metric {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

nav {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  align-items: center;
  justify-content: flex-start;
  padding: 14px 20px;
  border: 1px solid #e3ebf6;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 6px 16px rgb(23 43 99 / 8%);
}

.nav-date {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px 7px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #4b8dff, #2563eb);
  box-shadow: 0 4px 12px rgb(37 99 235 / 28%);
  color: #fff;
  font-size: 15px;
  line-height: 1;
  white-space: nowrap;
}

.nav-date__icon {
  font-size: 16px;
}

.nav-date__label {
  color: rgb(255 255 255 / 86%);
  font-size: 14px;
  letter-spacing: 0.4px;
}

.nav-date__value {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.3px;
  font-variant-numeric: tabular-nums;
}

.nav-date + b {
  margin-left: 2px;
}

nav .replies-button.el-button {
  margin-left: auto;
}

nav .el-button {
  margin: 0;
}

.scope {
  justify-content: flex-start;
  gap: 16px 28px;
  margin: 12px 0 16px;
}

h1 {
  font-size: 24px;
  margin: 0;
}

.report > section {
  padding: 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
  scroll-margin-top: 76px;
}

.report :deep(h2) {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eaf0f8;
  font-size: 18px;
}

.report :deep(h2 .el-icon) {
  color: #3275ee;
  font-size: 19px;
}

.report :deep(.tip-icon) {
  color: #9aaac2;
  font-size: 15px;
  cursor: help;
}

.report :deep(.tip-icon:hover) {
  color: #3275ee;
}

.weight-summary {
  margin-left: auto;
  color: #98a2b3;
  font-size: 13px;
  font-weight: 400;
}

.quality-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.quality-card {
  box-sizing: border-box;
  padding: 16px 18px;
  border: 1px solid #e6ecf6;
  border-radius: 12px;
  background: #fff;
}

.quality-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #344054;
  font-size: 14px;
}

.quality-card__head > small {
  padding: 2px 8px;
  border-radius: 6px;
  background: #f0f3f8;
  color: #8a94a6;
  font-size: 12px;
}

.quality-card__score {
  margin: 12px 0 10px;
  color: #1d2939;
}

.quality-card__score b {
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}

.quality-card__score .score--red {
  color: #e5484d;
}

.quality-card__score .score--blue {
  color: #2f6bff;
}

.quality-card__score small {
  color: #98a2b3;
  font-size: 14px;
}

.quality-card--total {
  border-color: #fde3e3;
  background: #fff5f5;
}

.quality-card--total .quality-card__head > span {
  color: #b42318;
  font-weight: 600;
}

.risk-tag {
  padding: 2px 9px;
  border-radius: 6px;
  background: #fee4e2;
  color: #b42318;
  font-size: 12px;
  font-style: normal;
}

.quality-card--total .quality-card__score b {
  color: #e5484d;
}

.risk-hint,
.quality-card__hint {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 10px 0 0;
  color: #b42318;
  font-size: 13px;
  line-height: 1.5;
}

.risk-hint .el-icon {
  color: #e5484d;
  font-size: 15px;
}

.quality-card__hint {
  color: #98a2b3;
}

@media (max-width: 900px) {
  .quality-metrics {
    grid-template-columns: 1fr;
  }
}

h3 {
  margin: 22px 0 12px;
  font-size: 16px;
}

.platform-tabs {
  margin: 16px 0;
}

p {
  color: #464646;
  line-height: 1.75;
  margin: 10px 0 0;
}

.scores,
.low-list,
.metrics {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 224px), 1fr));
}

.scores > div,
.low-list button,
.metrics > div,
.advice {
  background: #f6f9fe;
  border-radius: 10px;
  padding: 16px;
}

.dimension-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.dimension-card__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #243a59;
  font-size: 15px;
  font-weight: 600;
}

.dimension-card__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  font-size: 18px;
  flex: none;
}

.dimension-card__score {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.2;
  margin: 8px 0 14px;
  white-space: nowrap;
}

.dimension-card__score small {
  font-size: 14px;
  color: #8b9bb4;
  font-weight: 400;
}

.scores small,
.metrics small {
  font-size: 14px;
  color: #586d8c;
  font-weight: 400;
}

.dim-metric {
  margin-top: 12px;
}

.dim-metric__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  color: #546a87;
  font-size: 14px;
}

.dim-metric__row em {
  color: #93a3bb;
  font-size: 12px;
  font-style: normal;
  margin-left: 4px;
}

.dim-metric__row b {
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
}

.dim-metric__bar {
  height: 6px;
  border-radius: 3px;
  background: #e7edf6;
  overflow: hidden;
  margin-top: 6px;
}

.dim-metric__bar span {
  display: block;
  height: 100%;
  border-radius: 3px;
}

.dimension-card__shortfall {
  margin-top: 14px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #fff1f1;
  color: #d9483f;
  font-size: 13px;
  line-height: 1.6;
}

.metrics .dimension-score b {
  font-size: 28px;
  color: #285ee0;
}

.metrics .el-progress {
  margin-top: 8px;
}

.scores .total {
  background: linear-gradient(140deg, #2453ce, #477ff7);
  color: white;
}

.total__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.total strong {
  display: inline;
  font-size: 40px;
  color: white;
  white-space: nowrap;
}

.total small {
  color: rgb(255 255 255 / 78%);
}

.metric {
  margin-top: 6px;
  color: #546a87;
  font-size: 15px;
}

.metrics .metric {
  margin: 0 0 12px;
}

.metrics b {
  font-size: 20px;
  color: #213753;
}

.low-list button {
  font-size: 15px;
  border: 1px solid transparent;
  cursor: pointer;
  color: #536b8d;
  text-align: left;
}

.low-list button:hover {
  border-color: #86acf7;
}

.low-list b {
  float: right;
  color: #bd5029;
}

.question {
  display: block;
  margin: 12px 0;
  font-size: 16px;
  color: #192c48;
}

.link,
.advice b {
  color: #2459cc;
}

.report :deep(.el-table) {
  font-size: 16px;
  --el-table-header-bg-color: #f4f7fc;
  --el-table-header-text-color: #536b8d;
  --el-table-border-color: #eaf0f8;
}
</style>
