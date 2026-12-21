<template>
  <article
    :key="route.params.reportId"
    ref="root"
    class="report"
  >
    <header>
      <div>
        <h1>
          AI 可见性诊断报告
          <span v-if="modules.overview.brand">
            —— {{ modules.overview.brand }}
          </span>
        </h1>
      </div>
      <ElButton
        class="back-button"
        :icon="Back"
        @click="$router.push('/projects')"
      >
        <span class="label-full">返回报告列表</span>
        <span class="label-short">返回</span>
      </ElButton>
    </header>

    <!-- 报告导览 -->
    <nav
      ref="reportNav"
      aria-label="报告导览"
    >
      <div class="nav-tools">
        <span
          v-if="modules.overview.brand"
          class="nav-date"
        >
          <ElIcon class="nav-date__icon">
            <Calendar />
          </ElIcon>
          <span class="nav-date__label">报告日期</span>
          <strong class="nav-date__value">{{
            formatListDate(report?.date)
          }}</strong>
        </span>
        <ElButton
          class="replies-button"
          type="primary"
          plain
          @click="showReplies()"
        >
          回复明细
        </ElButton>
        <ElDropdown
          trigger="click"
          placement="bottom-end"
          :disabled="!complete || exporting || exportingPdf"
          @command="handleExportCommand"
        >
          <ElButton
            class="export-button"
            type="primary"
            :icon="Download"
            :loading="exporting || exportingPdf"
            :disabled="!complete || exporting || exportingPdf"
          >
            <span class="label-full">导出报告</span>
            <span class="label-short">导出</span>
            <ElIcon class="export-caret"><ArrowDown /></ElIcon>
          </ElButton>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem command="html">导出 HTML</ElDropdownItem>
              <ElDropdownItem command="pdf">导出 PDF</ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
      </div>
      <div class="nav-links">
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
      </div>
    </nav>

    <!-- 研究范围：独立于整体表现总览模块 -->
    <div
      v-if="report"
      class="scope"
    >
      <span class="scope__label">
        <ElIcon><InfoFilled /></ElIcon>
        研究范围
      </span>
      <span class="scope__platforms">
        <AiPlatform
          v-for="name in report.platforms"
          :key="name"
          :name="name"
          show-name
        />
      </span>
      <span>{{ report.questionCount }} 条提问词</span>
      <span>每题每平台采样 {{ report.sampleCount }} 轮</span>
      <ElButton
        class="scope__replies"
        type="primary"
        @click="showReplies()"
      >
        查看 {{ report.responseCount }} 条回复 →
      </ElButton>
    </div>

    <!-- 整体表现总览 -->
    <section>
      <h2>
        <ElIcon><DataAnalysis /></ElIcon> 整体表现总览
        <ElTooltip
          content="综合总分反映品牌在所选 AI 平台上的整体表现。"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <ModuleContent
        :state="modules.overview"
        @retry="loadModule('overview')"
      >
        <!-- 评分构成与驱动指标 -->
        <h3>评分构成与驱动指标</h3>
        <div class="scores">
          <div class="total">
            <div class="score-head">
              <span class="score-title">综合总分</span>
              <strong>{{ report.score }} <small>/ 100</small></strong>
            </div>
          </div>
          <div
            v-for="block in scoreBlocks"
            :key="block.key"
            class="dimension-card"
          >
            <div class="score-head">
              <span class="score-title">
                {{ block.scoreLabel }}
                <ElTooltip
                  :content="sectionTips[block.key]"
                  placement="top"
                  width="280"
                >
                  <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
                </ElTooltip>
              </span>
              <div
                class="dimension-card__score"
                :style="{ color: dimensionTheme[block.key].score }"
              >
                {{ block.score }} <small>/ 100</small>
              </div>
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
                <b :style="{ color: metricTone(block.key) }">
                  {{ block.metrics[i] }}
                </b>
              </div>
              <div class="dim-metric__bar">
                <span
                  :style="{
                    width: metricPercent(block.metrics[i]) + '%',
                    background: metricTone(block.key),
                  }"
                />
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
      </ModuleContent>
    </section>

    <!-- 内容质量 / 品牌曝光分析 / 品牌情感分析 -->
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
        >
          {{ block.weightSummary }}
        </span>
        <span
          v-if="
            block.key === 'sentiment' &&
            modules.sentiment.data &&
            !block.weightSummary
          "
          class="section-score"
        >
          {{ block.scoreLabel }}
          <b>{{ block.score }}</b
          ><small>/ 100</small>
        </span>
      </h2>
      <ModuleContent
        :state="modules[block.key]"
        @retry="loadModule(block.key)"
      >
        <div
          v-if="block.key === 'quality'"
          class="quality-metrics"
        >
          <div class="quality-card quality-card--total">
            <div class="score-head">
              <span class="score-title">{{ block.scoreLabel }}</span>
              <em
                v-if="block.riskTag"
                class="risk-tag"
              >
                {{ block.riskTag }}
              </em>
              <div class="quality-card__score">
                <b>{{ block.score }}</b> <small>/ 100</small>
              </div>
            </div>
          </div>
          <div
            v-for="(label, i) in block.labels"
            :key="label"
            class="quality-card"
          >
            <div class="score-head">
              <span class="score-title">{{ label }}</span>
              <small>{{ block.rules[i] }}</small>
              <div class="quality-card__score">
                <b :class="i === 0 ? 'score--red' : 'score--blue'">
                  {{ block.metrics[i] }}
                </b>
                <small>/ 100</small>
              </div>
            </div>
            <ElProgress
              :percentage="parseFloat(block.metrics[i])"
              :show-text="false"
              :color="i === 0 ? '#e5484d' : '#2f6bff'"
              :stroke-width="8"
            />
          </div>
        </div>
        <!-- 品牌情感分析：正向率、中性率、负向率独立卡片 -->
        <div
          v-else-if="block.key === 'sentiment'"
          class="sentiment-metrics"
        >
          <div
            v-for="(label, i) in block.labels"
            :key="label"
            class="sentiment-card"
          >
            <div class="score-head">
              <span class="score-title">{{ label }}</span>
              <small>{{ block.rules[i] }}</small>
              <div
                class="sentiment-card__value"
                :style="{ color: sentimentTones[i] }"
              >
                <b>{{ metricValue(block.metrics[i]) }}</b>
                <span>%</span>
              </div>
            </div>
            <div class="sentiment-card__bar">
              <span
                :style="{
                  width: metricPercent(block.metrics[i]) + '%',
                  background: sentimentTones[i],
                }"
              />
            </div>
          </div>
        </div>
        <div
          v-else
          class="metrics"
        >
          <div class="dimension-score score-head">
            <span class="score-title">{{ block.scoreLabel }}</span>
            <div>
              <b>{{ block.score }}</b> / 100
            </div>
          </div>
          <div
            v-for="(label, i) in block.labels"
            :key="label"
            :class="block.key === 'exposure' ? 'exposure-metric' : undefined"
          >
            <template v-if="block.key === 'exposure'">
              <div class="score-head">
                <span class="score-title">{{ label }}</span>
                <small>{{ block.rules[i] }}</small>
                <div class="exposure-metric__value">
                  <b>{{ parseFloat(block.metrics[i]) }}</b>
                  <span>%</span>
                </div>
              </div>
              <ElProgress
                :percentage="parseFloat(block.metrics[i])"
                :show-text="false"
                color="#2f6bff"
              />
            </template>
            <template v-else>
              <div class="score-head">
                <span class="score-title">{{ label }}</span>
                <small>{{ block.rules[i] }}</small>
                <b>{{ block.metrics[i] }}</b>
              </div>
              <ElProgress
                :percentage="parseFloat(block.metrics[i])"
                :show-text="false"
                color="#4275f5"
              />
            </template>
          </div>
        </div>
        <template v-if="block.ranks.length">
          <h3>
            {{ block.key === "exposure" ? "品牌曝光分榜单" : "品牌情感对比" }}
          </h3>
          <RankTable
            :labels="block.rankLabels"
            :target="report?.brand"
            :rows="block.ranks"
          />
        </template>
        <ScoreTrend
          v-if="block.trend"
          :trend="block.trend"
          :data-chart="block.key"
        />
        <h3>{{ block.heading }}</h3>
        <div
          class="low-list"
          :data-dimension="block.key"
        >
          <button
            v-for="item in block.lows"
            :key="item.platform + item.num"
            @click="showReplies(item)"
          >
            <span class="question-line question-line--head">
              <AiPlatform
                :name="item.platform"
                show-name
              />
              <span class="link">查看回复 →</span>
            </span>
            <span class="question-line question-line--body">
              <span class="question-index">
                Q{{ String(item.num).padStart(3, "0") }}
              </span>
              <span class="question">{{ item.text }}</span>
              <b>{{ item.points }} 分</b>
            </span>
          </button>
        </div>
        <p
          v-if="block.advice?.trim()"
          class="advice"
        >
          <b>行动建议　</b>{{ block.advice }}
        </p>
      </ModuleContent>
    </section>

    <!-- 引用源分析 -->
    <section>
      <h2>
        <ElIcon><Link /></ElIcon> 引用源分析
        <ElTooltip
          content="统计 AI 回答引用各站点的次数及其占比。"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <ModuleContent
        :state="modules.citation"
        @retry="loadModule('citation')"
      >
        <!-- 综合引用 -->
        <div v-if="citations.overview">
          <h3>综合引用Top{{ citations.overview.rows.length }}</h3>
        </div>
        <RankTable
          :labels="['引用站点', '域名', '次数', '占比']"
          :rows="citations.overview?.rows ?? []"
        />
        <!-- 各平台明细 -->
        <div class="platform-heading">
          <h3>各平台明细</h3>
          <AiPlatformTabs
            v-if="selected"
            :platforms="citations.details.map((source) => source.platform)"
            :model-value="selected.platform"
            @update:model-value="platform = $event"
          />
        </div>
        <p v-if="!selected">暂无平台明细</p>
        <template v-if="selected?.summary">
          <RankTable
            :labels="['引用站点', '域名', '次数', '占比']"
            :rows="selected.summary.rows"
          />
        </template>
      </ModuleContent>
    </section>

    <!-- 直接引用分析 -->
    <section>
      <h2>
        <ElIcon><Connection /></ElIcon> 直接引用分析
        <ElTooltip
          :content="directTips.definition"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <ModuleContent
        :state="modules.direct"
        @retry="loadModule('direct')"
      >
        <p v-if="!modules.direct.data.direct?.length">暂无直接引用数据</p>
        <div
          v-for="direct in modules.direct.data.direct"
          :key="direct.platform"
        >
          <div class="direct-row">
            <h3 class="direct-platform">
              <AiPlatform
                :name="direct.platform"
                show-name
              />
            </h3>
            <div class="direct-stats">
              <div class="direct-stat">
                <span>可识别回复</span>
                <b>{{ direct.available }} <small>条</small></b>
              </div>
              <div class="direct-stat">
                <span>提及{{ report?.brand || "品牌" }}</span>
                <b>{{ direct.mentions }} <small>条</small></b>
              </div>
              <div class="direct-stat">
                <span>含直接引用回答</span>
                <b>{{ direct.answers }} <small>条</small></b>
              </div>
              <div class="direct-stat direct-stat--accent">
                <span>直接引用</span>
                <b>{{ direct.total }} <small>次</small></b>
              </div>
            </div>
          </div>
          <RankTable
            :labels="['站点', '域名', '平台引用', '品牌引用', '引用差值']"
            :rows="direct.rows"
            :header-tips="directTips.headers"
          />
        </div>
      </ModuleContent>
    </section>

    <!-- 商品卡分析 -->
    <section>
      <h2>
        <ElIcon><ShoppingBag /></ElIcon> 商品卡分析
        <ElTooltip
          content="统计 AI 回答中展示商品卡的情况。"
          placement="top"
          width="280"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </h2>
      <ModuleContent
        :state="modules.card"
        @retry="loadModule('card')"
      >
        <b v-if="modules.card.data.cardStatus">
          {{ modules.card.data.cardStatus }}
        </b>
        <p v-if="modules.card.data.cardNote">
          {{ modules.card.data.cardNote }}
        </p>
      </ModuleContent>
    </section>
  </article>
</template>

<script setup>
import AiPlatformTabs from "../../components/AiPlatformTabs.vue";
import AiPlatform from "../../components/AiPlatform.vue";
import { visibilitySections } from "../../utils/visibilitySections.js";
import { formatListDate } from "../../utils/dateFormat.js";
import { visibilityNavigation } from "../../stores/modules/visibilityNavigation.js";
import { useReportNavigation } from "../../hooks/useReportNavigation.js";
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from "vue";
import {
  ElButton,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
  ElMessage,
  ElMessageBox,
  ElProgress,
  ElTooltip,
} from "element-plus";
import {
  ArrowDown,
  Back,
  Calendar,
  Connection,
  DataAnalysis,
  DocumentChecked,
  Download,
  Histogram,
  InfoFilled,
  Link,
  PieChart,
  QuestionFilled,
  ShoppingBag,
} from "@element-plus/icons-vue";
import {
  onBeforeRouteLeave,
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
} from "vue-router";
import ModuleContent from "./ModuleContent.vue";
import {
  getVisibilityOverview,
  getVisibilityQuality,
  getVisibilityExposure,
  getVisibilitySentiment,
  getVisibilitySources,
  getVisibilityDirect,
  getVisibilityCards,
} from "../../apis/reports.js";
import ScoreTrend from "./ScoreTrend.vue";
import { groupReportCitations } from "../../utils/reportCitations.js";
import RankTable from "./RankTable.vue";
import { multiTags } from "../../stores/modules/tags.js";
import {
  dimensionTheme,
  metricPercent,
  metricTone,
  metricValue,
  sentimentTones,
  shortfallOf,
  sortScoreBlocks,
} from "../../utils/visibilityScore.js";

const route = useRoute();
const router = useRouter();

// 报告模块与接口
const requests = {
  overview: getVisibilityOverview,
  quality: getVisibilityQuality,
  exposure: getVisibilityExposure,
  sentiment: getVisibilitySentiment,
  citation: getVisibilitySources,
  direct: getVisibilityDirect,
  card: getVisibilityCards,
};
const moduleKeys = Object.keys(requests);
const modules = reactive(
  Object.fromEntries(
    moduleKeys.map((key) => [
      key,
      {
        data: null,
        brand: "",
        loading: false,
        error: "",
      },
    ]),
  ),
);
const exporting = ref(false);
const exportingPdf = ref(false);
const complete = computed(() => moduleKeys.every((key) => modules[key].data));
let requestId = 0;

const loadModule = async (key, id = requestId) => {
  const state = modules[key];
  state.loading = true;
  state.error = "";
  state.data = null;
  state.brand = "";
  try {
    const response = await requests[key](route.params.reportId);
    if (id !== requestId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未获取到模块数据。");
    }
    state.brand = response.data.brand || "";
    if (!response.data.empty) state.data = response.data;
  } catch (reason) {
    if (id === requestId) {
      state.error = reason?.message || "模块加载失败，请重试。";
    }
  } finally {
    if (id === requestId) state.loading = false;
  }
};

const restorePosition = async (id) => {
  await nextTick();
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const wrap = root.value?.closest(".el-scrollbar__wrap");
  if (!wrap || id !== requestId) return;
  // 加载期间用户已经开始阅读时，保留当前滚动位置。
  if (wrap.scrollTop > 0) return;
  const target = visibilityNavigation.target || route.hash;
  visibilityNavigation.target = "";
  const index = sectionIndex(target);
  if (index >= 0) goToSection(index);
  else wrap.scrollTop = currentTag()?.reportView?.scrollTop ?? 0;
};

const load = async () => {
  const id = ++requestId;
  await Promise.all(moduleKeys.map((key) => loadModule(key, id)));
  if (id === requestId) await restorePosition(id);
};

onBeforeUnmount(() => {
  requestId++;
  visibilityNavigation.target = "";
  visibilityNavigation.activeIndex = 0;
  visibilityNavigation.sections = visibilitySections();
});

const report = computed(() => modules.overview.data);

const scoreBlocks = computed(() => sortScoreBlocks(report.value.dimensions));
const citations = computed(() => groupReportCitations(modules.citation.data));
const root = ref(null);
const sections = computed(() => visibilitySections(report.value?.dimensions));
const sectionIndex = (path) =>
  sections.value.findIndex((item) => "#" + item.key === path);
const navigation = computed(() => sections.value.map((item) => item.name));
const { reportNav, activeIndex, goToSection } = useReportNavigation(() =>
  Array.from(root.value?.querySelectorAll(":scope > section") ?? []),
);

const platform = ref("");
const selected = computed(
  () =>
    citations.value.details.find((item) => item.platform === platform.value) ||
    citations.value.details[0],
);
const icons = {
  quality: DocumentChecked,
  exposure: Histogram,
  sentiment: PieChart,
};
// 模块数据来自独立接口，可能不带 key；统一用导览 section 的 key 驱动样式分支。
const blocks = computed(() =>
  sections.value
    .filter((section) => icons[section.key])
    .map((section) => ({
      ...section,
      ...(modules[section.key].data ?? {}),
      key: section.key,
    })),
);
// 直接引用分析
const directTips = {
  definition:
    "品牌直接引用指 AI 在描述品牌或产品时，在句内直接标注来源站点的情况。",
  headers: {
    引用差值:
      "“引用差值”即平台引用次数减去品牌引用次数，表示 AI 引用了该站点、但未用于描述本品牌的次数。缺口越大，越值得优先检查该站点是否需要补充品牌信息。",
  },
};

// 内容质量、品牌曝光分析、品牌情感分析
const sectionTips = {
  quality: "评估 AI 回答中品牌信息的准确性和时效性。",
  exposure:
    "提及率表示提到品牌的回答占比。Top1 率和 Top3 率分别表示品牌排在首位和前三位的回答占比，不等同于主动推荐率。",
  sentiment: "展示 AI 提及品牌时，正向、中性和负向评价各自的占比。",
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

const reportSnapshot = () => ({
  ...report.value,
  blocks: blocks.value,
  ...modules.citation.data,
  ...modules.direct.data,
  ...modules.card.data,
});

const exportReport = async () => {
  if (exporting.value || !complete.value) return;
  const id = requestId;
  exporting.value = true;
  try {
    const { downloadVisibilityReport } =
      await import("../../utils/downloadVisibilityReport.js");
    if (id !== requestId || !complete.value || !root.value) return;
    await downloadVisibilityReport(reportSnapshot(), root.value, directTips);
  } catch {
    ElMessage.error("报告导出失败，请重试。");
  } finally {
    exporting.value = false;
  }
};

const exportPdf = async () => {
  if (exportingPdf.value || !complete.value) return;
  const id = requestId;
  exportingPdf.value = true;
  try {
    const { downloadVisibilityReportPdf } =
      await import("../../utils/downloadVisibilityReport.js");
    if (id !== requestId || !complete.value || !root.value) return;
    await downloadVisibilityReportPdf(reportSnapshot(), root.value, directTips);
  } catch (reason) {
    ElMessage.error(reason?.message || "PDF 导出失败，请重试。");
  } finally {
    exportingPdf.value = false;
  }
};

const exportFormats = {
  html: {
    name: "HTML",
    tip: "确认后将下载一份自包含的报告文件。",
  },
  pdf: {
    name: "PDF",
    tip: "确认后将生成并下载 PDF 文件。",
  },
};

const handleExportCommand = async (command) => {
  const format = exportFormats[command];
  if (!format || !complete.value || exporting.value || exportingPdf.value) {
    return;
  }
  try {
    await ElMessageBox.confirm(
      `即将导出 ${format.name} 格式的诊断报告。${format.tip}`,
      "确认导出",
      {
        confirmButtonText: `确认导出 ${format.name}`,
        cancelButtonText: "取消",
        type: "info",
      },
    );
  } catch {
    return;
  }
  if (command === "html") {
    await exportReport();
  } else {
    await exportPdf();
  }
};

watch([sections, activeIndex], ([items, index]) => {
  visibilityNavigation.sections = items;
  visibilityNavigation.activeIndex = index;
});

watch(
  () => visibilityNavigation.target,
  (target) => {
    if (!target || !root.value) return;
    goToSection(sectionIndex(target));
    visibilityNavigation.target = "";
  },
);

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
.scope {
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
  font-size: 16px;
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

nav .nav-links,
nav .nav-tools {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
}

nav .nav-tools {
  gap: 10px;
}

nav .nav-date {
  margin-right: auto;
}

nav .el-button {
  margin: 0;
}

.scope {
  box-sizing: border-box;
  justify-content: flex-start;
  gap: 12px 20px;
  padding: 12px 16px;
  margin: 0;
  border: 1px solid #e3ebf6;
  border-radius: 12px;
  background: #fff;
}

.scope__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #475569;
  font-weight: 600;
}

.scope__label .el-icon {
  color: #409eff;
  font-size: 14px;
}

.scope__platforms {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.scope__platforms :deep(.ai-platform) {
  --platform-icon-size: 16px;
  padding: 4px 10px;
  border: 1px solid #e6ecf6;
  border-radius: 999px;
  background: #fff;
}

.scope__replies.el-button {
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: 8px;
  background: #eaf1ff;
  color: #2459cc;
  font-size: 16px;
  font-weight: 500;
}

.scope__replies.el-button:hover,
.scope__replies.el-button:focus {
  background: #dce8ff;
  color: #1d4bb5;
}

.direct-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 6px 0 12px;
}

.direct-platform {
  margin: 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
}

.direct-stats {
  display: flex;
  gap: 8px;
}

.direct-stat {
  min-width: 96px;
  padding: 8px 12px;
  border-radius: 6px;
  background: #f5f7fa;
}

.direct-stat > span {
  display: block;
  color: #98a2b3;
  font-size: 12px;
  white-space: nowrap;
}

.direct-stat b {
  color: #1e293b;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
}

.direct-stat small {
  color: #98a2b3;
  font-size: 12px;
  font-weight: 400;
}

.direct-stat--accent {
  background: #eff4ff;
}

.direct-stat--accent > span,
.direct-stat--accent b {
  color: #2459cc;
}

.direct-stat--accent small {
  color: #2459cc;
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
  font-size: 20px;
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
  font-size: 14px;
  font-weight: 400;
}

.section-score {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  margin-left: auto;
  color: #7b8ba3;
  font-size: 14px;
  font-weight: 400;
}

.section-score b {
  color: #e8703a;
  font-size: 18px;
  font-weight: 700;
}

.section-score small {
  color: #a3afbf;
  font-size: 14px;
}

.quality-metrics {
  display: grid;
  gap: 14px;
}

.quality-card {
  box-sizing: border-box;
  padding: 16px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 10px rgb(23 43 99 / 8%);
}

.quality-card__score {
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

.risk-tag {
  padding: 2px 9px;
  border-radius: 6px;
  background: #fee4e2;
  color: #b42318;
  font-size: 14px;
  font-style: normal;
}

.quality-card--total .quality-card__score b {
  color: #e5484d;
}

.sentiment-metrics {
  display: grid;
  gap: 14px;
}

.sentiment-card {
  box-sizing: border-box;
  padding: 18px 20px 20px;
  border: 1px solid #e7ebf2;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 10px rgb(23 43 99 / 6%);
}

.sentiment-card__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  line-height: 1;
}

.sentiment-card__value b {
  font-size: 30px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.sentiment-card__value span {
  font-size: 16px;
  font-weight: 600;
}

.sentiment-card__bar {
  height: 6px;
  border-radius: 3px;
  background: #e9edf5;
  overflow: hidden;
}

.sentiment-card__bar span {
  display: block;
  height: 100%;
  border-radius: 3px;
}

h3 {
  margin: 22px 0 12px;
  font-size: 18px;
}

.platform-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin: 22px 0 12px;
}

.platform-heading h3 {
  margin: 0;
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
  border-radius: 10px;
  padding: 16px;
  background: #fff;
  box-shadow: 0 2px 10px rgb(23 43 99 / 8%);
}

.score-title {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #243a59;
  font-size: 18px;
  font-weight: 600;
}

.dimension-card__score {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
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
  font-size: 16px;
}

.dim-metric__row em {
  color: #93a3bb;
  font-size: 14px;
  font-style: normal;
  margin-left: 4px;
}

.dim-metric__row b {
  font-size: 16px;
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
  background: #f2f4f7;
  color: #6b7280;
  font-size: 16px;
  line-height: 1.6;
}

.metrics .dimension-score b {
  font-size: 30px;
  color: #285ee0;
}

.metrics .exposure-metric {
  box-sizing: border-box;
  border: 1px solid #e6ecf6;
}

.exposure-metric__value {
  color: #2f6bff;
  line-height: 1;
}

.metrics .exposure-metric__value b {
  font-size: 30px;
  font-weight: 700;
  color: #2f6bff;
}

.exposure-metric__value span {
  margin-left: 3px;
  font-size: 16px;
}

.metrics .exposure-metric .el-progress {
  margin-top: 0;
}

.metrics .el-progress {
  margin-top: 8px;
}

.scores .total {
  background: linear-gradient(140deg, #2453ce, #477ff7);
  color: white;
}

.score-head .score-title {
  color: inherit;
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

.metrics b {
  font-size: 20px;
  color: #213753;
}

.low-list > button {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 16px;
  border: 1px solid transparent;
  cursor: pointer;
  color: #536b8d;
  text-align: left;
  background: linear-gradient(180deg, #fff6f6 0%, #fff 70%);
}

.question-line {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.question-line--head {
  justify-content: space-between;
}

.question-index {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}

.low-list > button:hover {
  border-color: #86acf7;
}

.low-list[data-dimension="exposure"] > button {
  background: linear-gradient(180deg, #fffaf0 0%, #fff 70%);
}

.low-list b {
  margin-left: auto;
  color: #bd5029;
  white-space: nowrap;
}

.question {
  font-size: 16px;
  color: #192c48;
}

.low-list .link {
  white-space: nowrap;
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

.export-button .label-short {
  display: none;
}

.export-caret {
  margin-left: 4px;
}

.back-button .label-short {
  display: none;
}

/* 手机端：收窄卡片与导航间距，横向空间不足的区块允许换行 */
@media (max-width: 768px) {
  .report {
    gap: 12px;
  }

  .report > section {
    padding: 14px;
  }

  h1 {
    font-size: 18px;
  }

  header > div {
    min-width: 0;
  }

  .back-button.el-button {
    margin-left: auto;
    padding: 5px 10px;
    font-size: 13px;
  }

  .back-button :deep(.el-icon) {
    display: none;
  }

  .back-button .label-full {
    display: none;
  }

  .back-button .label-short {
    display: inline;
  }

  nav {
    gap: 8px 0;
    padding: 10px 12px;
  }

  nav .nav-links {
    gap: 4px;
  }

  nav .nav-links > b {
    display: none;
  }

  nav .nav-link.el-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 28px;
    margin: 0;
    padding: 0 6px;
    color: #4b5f7d;
    font-size: 12px;
    line-height: 1;
    white-space: nowrap;
  }

  nav .nav-link.el-button[aria-current="location"] {
    color: #2563eb;
    font-weight: 600;
  }

  nav .nav-link.el-button:focus {
    outline: none;
    box-shadow: none;
  }

  .export-button :deep(.el-icon + span),
  .back-button :deep(.el-icon + span) {
    margin-left: 0;
  }

  .nav-date {
    gap: 5px;
    padding: 5px 10px;
  }

  .nav-date__icon,
  .nav-date__value {
    font-size: 13px;
  }

  .nav-date__label {
    display: none;
  }

  nav .replies-button.el-button {
    display: none;
  }

  .export-button :deep(.el-icon) {
    display: none;
  }

  .export-button .label-full {
    display: none;
  }

  .export-button .label-short {
    display: inline;
  }

  .scope {
    padding: 10px 12px;
  }

  .direct-row {
    flex-wrap: wrap;
    gap: 8px;
  }

  .direct-platform {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .direct-stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 8px;
  }

  .direct-stat {
    min-width: 0;
  }

  .direct-stat > span {
    white-space: normal;
  }

  .report :deep(h2) {
    flex-wrap: wrap;
    margin-bottom: 12px;
    padding-bottom: 10px;
    font-size: 17px;
  }
}
</style>

<style scoped src="./scoreHeader.css"></style>
