<template>
  <LoadingPanel v-if="loading" />
  <ErrorBar
    v-else-if="error"
    :message="error"
    @retry="load"
  />
  <ElEmpty
    v-else-if="!report"
    description="暂无已生成的洞察报告"
  />
  <article
    v-else
    ref="reportPage"
    :key="route.params.reportId"
    class="report"
  >
    <header>
      <div>
        <h1 v-if="demandOnly">{{ moduleTitle }} · {{ report.brand }}</h1>
        <h1 v-else>用户意图洞察报告 —— {{ report.brand }}</h1>
      </div>
      <ElButton
        class="back-button"
        :icon="Back"
        @click="$router.push('/intent-reports')"
      >
        <span class="label-full">返回洞察报告列表</span>
        <span class="label-short">返回</span>
      </ElButton>
    </header>

    <!-- 报告导览 -->
    <nav
      ref="reportNav"
      v-if="!demandOnly"
      aria-label="报告导览"
    >
      <div class="nav-tools">
        <span class="nav-date">
          <ElIcon class="nav-date__icon">
            <Calendar />
          </ElIcon>
          <span class="nav-date__label">报告日期</span>
          <strong class="nav-date__value">
            {{ formatListDate(report.date) }}
          </strong>
        </span>
        <ElButton
          class="export-button"
          type="primary"
          :icon="Download"
          :loading="exporting"
          :disabled="report.empty"
          @click="exportReport"
        >
          <span class="label-full">导出 HTML</span>
          <span class="label-short">导出</span>
        </ElButton>
      </div>
      <div class="nav-links">
        <b>报告导览</b>
        <ElButton
          v-for="(item, i) in navigation"
          :key="item.label"
          class="nav-link"
          :aria-current="activeIndex === i ? 'location' : undefined"
          link
          type="primary"
          @click="goToSection(i)"
        >
          {{ item.label }}
        </ElButton>
      </div>
    </nav>

    <!-- 报告说明 -->
    <section
      v-if="!demandOnly"
      ref="intro"
    >
      <h2>
        <ElIcon><Document /></ElIcon>
        报告说明
      </h2>
      <p>{{ report.description }}</p>
      <dl class="word-scope">
        <dt>
          <span class="word-label brand">分析对象</span>
        </dt>
        <dd>{{ report.object }}</dd>
        <dt>
          <span class="word-label industry">分析目标</span>
        </dt>
        <dd>{{ report.goal }}</dd>
      </dl>
    </section>

    <!-- 分析范围与种子词 -->
    <section
      v-if="!demandOnly"
      ref="scope"
    >
      <h2>
        <ElIcon><Collection /></ElIcon>
        分析范围与种子词
      </h2>
      <ElEmpty
        v-if="!report.rangeWords.length"
        description="暂无数据"
      />
      <dl
        v-else
        class="word-scope"
      >
        <template
          v-for="group in report.rangeWords"
          :key="group.label"
        >
          <dt>
            <span
              class="word-label"
              :class="wordTone[group.label]"
              >{{ group.label }}</span
            >
          </dt>
          <dd>{{ group.words.join("、") }}</dd>
        </template>
      </dl>
    </section>

    <!-- 用户需求洞察 -->
    <h2
      v-if="!demandOnly"
      ref="analysis"
      class="module-title"
    >
      {{ moduleTitle }}
    </h2>

    <!-- 用户问题 -->
    <section>
      <div class="section-heading">
        <h3>
          <ElIcon><ChatLineSquare /></ElIcon>
          用户问题 Top{{ report.hot.length }}
          <ElTooltip
            content="展示用户围绕品牌提问最多的问题榜单，按提问热度从高到低排列。越靠前代表越多用户关心，可优先作为内容与营销的选题方向。"
            placement="top"
            width="280"
          >
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </h3>
        <QuestionFilters
          v-model:query="filters.hot.query"
          v-model:attribute="filters.hot.attribute"
          :attributes="hotAttributes"
        />
      </div>
      <QuestionList
        :questions="report.hot"
        :filter-query="filters.hot.query"
        :filter-attribute="filters.hot.attribute"
      />
    </section>

    <!-- 种子词维度聚类 -->
    <section>
      <div class="section-heading">
        <h3>
          <ElIcon><Histogram /></ElIcon>
          种子词维度聚类：用户问题在种子词 Top{{ seeds.length }} 分布
          <ElTooltip
            :content="sectionTips.seeds"
            placement="top"
            width="280"
          >
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </h3>
        <QuestionFilters
          v-model:query="filters.seeds.query"
          v-model:attribute="filters.seeds.attribute"
          :attributes="seedAttributes"
        />
      </div>
      <ElEmpty
        v-if="!seeds.length"
        description="暂无种子词数据"
      />
      <div
        v-else
        class="seed-layout"
      >
        <aside class="seed-list">
          <div class="seed-list__head">种子词分布</div>
          <ul>
            <li
              v-for="(group, index) in visibleSeeds"
              :key="group.name"
            >
              <button
                type="button"
                class="seed-item"
                :class="{ active: index === activeSeed }"
                :aria-pressed="inlineSeeds ? undefined : index === activeSeed"
                :aria-expanded="inlineSeeds ? index === activeSeed : undefined"
                @click="selectSeed(index, $event.currentTarget)"
              >
                <span class="seed-item__name">{{ group.name }}</span>
                <span class="seed-item__share">
                  {{ group.share.toFixed(1) }}%
                </span>
                <ElIcon class="seed-item__icon"><ArrowRight /></ElIcon>
                <span class="seed-item__bar">
                  <i :style="{ width: group.share.toFixed(1) + '%' }" />
                </span>
              </button>
              <QuestionList
                v-if="inlineSeeds && index === activeSeed"
                :questions="group.questions"
                :filter-query="filters.seeds.query"
                :filter-attribute="filters.seeds.attribute"
                :limit="15"
              />
            </li>
          </ul>
          <ElButton
            v-if="seeds.length > seedLimit"
            class="seed-toggle"
            text
            type="primary"
            :aria-expanded="seedsExpanded"
            @click="toggleSeeds"
          >
            {{
              seedsExpanded
                ? "收起"
                : `查看更多（剩余 ${seeds.length - seedLimit} 条）`
            }}
          </ElButton>
        </aside>
        <QuestionList
          v-if="!inlineSeeds && activeSeedGroup"
          :key="activeSeedGroup.name"
          :questions="activeSeedGroup.questions"
          :filter-query="filters.seeds.query"
          :filter-attribute="filters.seeds.attribute"
          :limit="15"
        />
      </div>
    </section>

    <!-- 用户问题：总主题分布 -->
    <section>
      <div class="section-heading">
        <h3>
          <ElIcon><PieChart /></ElIcon>
          用户问题：总主题分布
          <ElTooltip
            :content="sectionTips.topics"
            placement="top"
            width="280"
          >
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </h3>
        <QuestionFilters
          v-model:query="filters.topics.query"
          v-model:attribute="filters.topics.attribute"
          :attributes="topicAttributes"
        />
      </div>
      <ElTable
        ref="topicTable"
        :data="topics"
        empty-text="暂无主题数据"
        row-key="name"
        row-class-name="expandable-row"
        @row-click="(row) => topicTable?.toggleRowExpansion(row)"
      >
        <ElTableColumn type="expand">
          <template #default="{ row }">
            <div class="detail">
              <QuestionList
                :questions="row.questions"
                :filter-query="filters.topics.query"
                :filter-attribute="filters.topics.attribute"
              />
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="主题类型"
          prop="name"
          min-width="165"
        />
        <ElTableColumn
          label="占比"
          min-width="160"
        >
          <template #default="{ row }">
            <div class="share">
              {{ row.share.toFixed(1) }}%
              <span>
                <i :style="{ width: row.share.toFixed(1) + '%' }" />
              </span>
            </div>
          </template>
        </ElTableColumn>
      </ElTable>
    </section>
    <footer>{{ report.notice }}</footer>
  </article>
</template>

<script setup>
import { useReportNavigation } from "../../hooks/useReportNavigation.js";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  toRefs,
  watch,
} from "vue";
import {
  ArrowRight,
  Back,
  Calendar,
  ChatLineSquare,
  Collection,
  Document,
  Download,
  Histogram,
  PieChart,
  QuestionFilled,
} from "@element-plus/icons-vue";
import {
  ElButton,
  ElEmpty,
  ElIcon,
  ElMessage,
  ElTable,
  ElTableColumn,
  ElTooltip,
} from "element-plus";
import { useRoute } from "vue-router";
import LoadingPanel from "../../components/LoadingPanel.vue";
import ErrorBar from "../../components/ErrorBar.vue";
import { getIntentReport, getIntentReports } from "../../apis/reports.js";
import QuestionFilters from "./QuestionFilters.vue";
import QuestionList from "./QuestionList.vue";
import { formatListDate } from "../../utils/dateFormat.js";

const route = useRoute();
const demandOnly = computed(() => route.name === "demandInsight");
const moduleTitle = "用户需求洞察";
const wordTone = {
  品牌词: "brand",
  产品词: "product",
  行业核心词: "industry",
};
const sectionTips = {
  seeds:
    "按品牌词、产品词、行业核心词等种子词分组，统计每组关联的用户问题。用于判断用户讨论集中在哪些关键词方向上。",
  topics:
    "把全部用户问题按主题归类，展示各主题下的问题数量与占比。占比越高，说明该主题是用户更集中的关注点。",
};
const intro = ref(null);
const scope = ref(null);
const analysis = ref(null);
const navigation = [
  {
    label: "报告说明",
    target: intro,
  },
  {
    label: "分析范围与种子词",
    target: scope,
  },
  {
    label: moduleTitle,
    target: analysis,
  },
];

// 加载报告数据
const reportState = reactive({
  report: null,
  loading: false,
  error: "",
  exporting: false,
});
const { report, loading, error, exporting } = toRefs(reportState);
let requestId = 0;

const load = async () => {
  const id = ++requestId;
  loading.value = true;
  report.value = null;
  error.value = "";
  try {
    let reportId = route.params.reportId;
    if (demandOnly.value) {
      const list = await getIntentReports();
      if (id !== requestId) return;
      if (list?.code !== 200 || !Array.isArray(list.data?.lists)) {
        throw new Error(list?.message || "洞察报告列表加载失败。");
      }
      reportId = list.data.lists.find(
        (item) => item.report_id && item.status === "completed",
      )?.report_id;
      if (!reportId) return;
    }
    const response = await getIntentReport(reportId);
    if (id !== requestId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未获取到报告数据。");
    }
    const { hot, seeds, topics, rangeWords } = response.data;
    if (
      ![hot, seeds, topics, rangeWords].every(Array.isArray) ||
      !rangeWords.every((group) => Array.isArray(group?.words)) ||
      ![...seeds, ...topics].every(
        (group) =>
          Number.isFinite(group?.share) && Array.isArray(group.questions),
      )
    ) {
      throw new Error("洞察报告数据不完整，请重试。");
    }
    report.value = response.data;
  } catch (reason) {
    if (id !== requestId) return;
    report.value = null;
    error.value = reason?.message || "报告加载失败，请重试。";
  } finally {
    if (id === requestId) loading.value = false;
  }
};

onBeforeUnmount(() => {
  requestId++;
});

// 用户需求洞察
const createFilter = () => ({
  query: "",
  attribute: "",
});
const filters = reactive({
  hot: createFilter(),
  seeds: createFilter(),
  topics: createFilter(),
});

// 提取提问词属性
const attributeOptions = (groups) => [
  ...new Set(
    groups.flatMap((group) =>
      group.questions.flatMap((question) => question.attributes),
    ),
  ),
];

// 提取用户问题属性
const hotAttributes = computed(() =>
  attributeOptions([{ questions: report.value.hot }]),
);
const seedAttributes = computed(() => attributeOptions(report.value.seeds));
const topicAttributes = computed(() => attributeOptions(report.value.topics));

// 种子词与主题分组
const seeds = computed(() => report.value.seeds);
const topics = computed(() => report.value.topics);
const seedMedia = window.matchMedia("(max-width: 900px)");
const inlineSeeds = ref(seedMedia.matches);
const activeSeed = ref(inlineSeeds.value ? -1 : 0);
const seedLimit = 15;
const seedsExpanded = ref(false);
const visibleSeeds = computed(() =>
  seedsExpanded.value ? seeds.value : seeds.value.slice(0, seedLimit),
);

const toggleSeeds = () => {
  seedsExpanded.value = !seedsExpanded.value;
  if (!seedsExpanded.value && activeSeed.value >= seedLimit) {
    activeSeed.value = inlineSeeds.value ? -1 : 0;
  }
};

const syncSeedLayout = (event) => {
  inlineSeeds.value = event.matches;
  if (!event.matches && activeSeed.value < 0) activeSeed.value = 0;
};
seedMedia.addEventListener("change", syncSeedLayout);
onBeforeUnmount(() => {
  seedMedia.removeEventListener("change", syncSeedLayout);
});

const selectSeed = async (index, button) => {
  if (inlineSeeds.value && activeSeed.value === index) {
    activeSeed.value = -1;
    return;
  }
  activeSeed.value = index;
  if (!inlineSeeds.value) return;
  await nextTick();
  button.scrollIntoView({ block: "nearest" });
};

const activeSeedGroup = computed(() => seeds.value[activeSeed.value]);

// 重置筛选与选中种子词
const resetView = () => {
  for (const filter of Object.values(filters)) {
    Object.assign(filter, createFilter());
  }
  activeSeed.value = inlineSeeds.value ? -1 : 0;
  seedsExpanded.value = false;
};

const topicTable = ref(null);
const reportPage = ref(null);
const { reportNav, activeIndex, goToSection } = useReportNavigation(() =>
  navigation.map((item) => item.target.value),
);

const exportReport = async () => {
  if (exporting.value || !reportPage.value) return;
  const id = requestId;
  exporting.value = true;
  try {
    const { downloadIntentReport } =
      await import("../../utils/downloadIntentReport.js");
    if (id === requestId && reportPage.value && !demandOnly.value) {
      downloadIntentReport(reportPage.value, report.value, sections.value);
    }
  } catch {
    ElMessage.error("报告导出失败，请重试。");
  } finally {
    exporting.value = false;
  }
};

// 导出所需的榜单数据
const sections = computed(() => [
  {
    groups: seeds.value,
    seed: true,
  },
  {
    groups: topics.value,
    seed: false,
  },
]);

watch(
  [demandOnly, () => route.params.reportId],
  () => {
    resetView();
    load();
  },
  { immediate: true },
);
</script>

<style scoped src="./report.css"></style>

<style scoped>
.nav-links,
.nav-tools {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
}

.nav-tools {
  gap: 10px;
  justify-content: space-between;
}

.nav-tools .export-button.el-button {
  margin-left: 0;
}

.export-button .label-short {
  display: none;
}

.back-button .label-short {
  display: none;
}

/* 手机端：收窄卡片与导航间距，筛选控件与描述区改为纵向排列 */
@media (max-width: 768px) {
  .report {
    gap: 12px;
  }

  header h1 {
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

  section {
    padding: 12px;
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

  .export-button :deep(.el-icon) {
    display: none;
  }

  .export-button :deep(.el-icon + span),
  .back-button :deep(.el-icon + span) {
    margin-left: 0;
  }

  .export-button .label-full {
    display: none;
  }

  .export-button .label-short {
    display: inline;
  }

  dl,
  dl.word-scope {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }

  dl dd {
    margin-bottom: 6px;
  }

  .section-heading :deep(.section-tools) {
    width: 100%;
  }

  .section-heading :deep(.el-input),
  .section-heading :deep(.el-select) {
    width: 100%;
  }
}
</style>
