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
        :icon="Back"
        @click="$router.push('/intent-reports')"
      >
        返回洞察报告列表
      </ElButton>
    </header>

    <nav
      ref="reportNav"
      v-if="!demandOnly"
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
      <ElButton
        class="export-button"
        type="primary"
        :icon="Download"
        :loading="exporting"
        @click="exportReport"
      >
        导出 HTML
      </ElButton>
    </nav>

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

    <section
      v-if="!demandOnly"
      ref="scope"
    >
      <h2>
        <ElIcon><Collection /></ElIcon>
        分析范围与种子词
      </h2>
      <dl class="word-scope">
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

    <h2
      v-if="!demandOnly"
      ref="analysis"
      class="module-title"
    >
      {{ moduleTitle }}
    </h2>

    <section>
      <div class="section-heading">
        <h3>
          <ElIcon><ChatLineSquare /></ElIcon>
          用户问题 Top{{ report.hot.length }}
          <ElTooltip
            :content="sectionTips.hot"
            placement="top"
            width="280"
          >
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </h3>
        <div class="section-tools">
          <ElInput
            v-model="hotFilter.query"
            :prefix-icon="Search"
            placeholder="搜索当前榜单"
            clearable
          />
          <ElSelect
            v-model="hotFilter.attribute"
            placeholder="提问词属性"
            clearable
          >
            <ElOption
              v-for="item in hotAttributes"
              :key="item"
              :label="item"
              :value="item"
            />
          </ElSelect>
        </div>
      </div>
      <QuestionList
        :questions="report.hot"
        external-filter
        :filter-query="hotFilter.query"
        :filter-attribute="hotFilter.attribute"
      />
    </section>

    <section
      v-for="part in sections"
      :key="part.key"
    >
      <div class="section-heading">
        <h3>
          <ElIcon><component :is="part.icon" /></ElIcon>
          {{ part.title }}
          <ElTooltip
            :content="sectionTips[part.key]"
            placement="top"
            width="280"
          >
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </h3>
        <div class="section-tools">
          <ElInput
            v-model="part.filter.query"
            :prefix-icon="Search"
            placeholder="搜索当前榜单"
            clearable
          />
          <ElSelect
            v-model="part.filter.attribute"
            placeholder="提问词属性"
            clearable
          >
            <ElOption
              v-for="item in partAttributes(part)"
              :key="item"
              :label="item"
              :value="item"
            />
          </ElSelect>
        </div>
      </div>
      <ElTable
        :ref="(table) => (groupTables[part.key] = table)"
        :data="part.groups"
        row-key="name"
        row-class-name="expandable-row"
        @row-click="(row) => groupTables[part.key]?.toggleRowExpansion(row)"
      >
        <ElTableColumn type="expand">
          <template #default="{ row }">
            <div class="detail">
              <QuestionList
                :questions="row.questions"
                external-filter
                :filter-query="part.filter.query"
                :filter-attribute="part.filter.attribute"
              />
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn
          v-if="part.seed"
          type="index"
          label="排名"
          width="68"
        />
        <ElTableColumn
          :label="part.seed ? '种子词' : '主题类型'"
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
                <i
                  :style="{
                    width:
                      (row.share / (part.groups[0].share || 1)) * 100 + '%',
                  }"
                />
              </span>
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn
          v-if="part.seed"
          label="核心意图归纳"
          prop="intent"
          min-width="160"
        />
      </ElTable>
    </section>
    <footer>{{ report.notice }}</footer>
  </article>
</template>

<script setup>
import { useReportNavigation } from "../../hooks/useReportNavigation.js";
import { computed, reactive, onBeforeUnmount, ref, watch } from "vue";
import {
  Back,
  Calendar,
  ChatLineSquare,
  Collection,
  Document,
  Download,
  Histogram,
  PieChart,
  QuestionFilled,
  Search,
} from "@element-plus/icons-vue";
import {
  ElButton,
  ElIcon,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTooltip,
} from "element-plus";
import { useRoute } from "vue-router";
import ErrorBar from "../../components/ErrorBar.vue";
import { getIntentReport, getIntentReports } from "../../apis/reports.js";
import QuestionList from "./QuestionList.vue";

const route = useRoute();
const demandOnly = computed(() => route.name === "demandInsight");
const moduleTitle = "用户需求洞察";
const wordTone = {
  品牌词: "brand",
  产品词: "product",
  行业核心词: "industry",
};
const sectionTips = {
  hot: "展示用户围绕品牌提问最多的问题榜单，按提问热度从高到低排列。越靠前代表越多用户关心，可优先作为内容与营销的选题方向。",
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
const report = ref(null);
const loading = ref(false);
const error = ref("");
let requestId = 0;

const load = async () => {
  const id = ++requestId;
  loading.value = true;
  error.value = "";
  try {
    let reportId = route.params.reportId;
    if (demandOnly.value) {
      const list = await getIntentReports();
      if (id !== requestId) return;
      if (list?.code !== 200) {
        throw new Error(list?.message || "洞察报告列表加载失败。");
      }
      reportId = list.data?.lists?.find((item) => item.report_id)?.report_id;
      if (!reportId) throw new Error("暂无已生成的洞察报告。");
    }
    const response = await getIntentReport(reportId);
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
    if (id === requestId) loading.value = false;
  }
};

onBeforeUnmount(() => {
  requestId++;
});

// 过滤用户问题
const hotFilter = reactive({
  query: "",
  attribute: "",
});

// 榜单筛选状态
const seedFilter = reactive({ query: "", attribute: "" });
const topicFilter = reactive({ query: "", attribute: "" });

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
const partAttributes = (part) => attributeOptions(part.groups);

const groupTables = {};
const reportPage = ref(null);
const { reportNav, activeIndex, goToSection } = useReportNavigation(() =>
  navigation.map((item) => item.target.value),
);
const exporting = ref(false);

const exportReport = async () => {
  if (exporting.value || !reportPage.value) return;
  exporting.value = true;
  try {
    const { downloadIntentReport } =
      await import("../../utils/downloadIntentReport.js");
    if (reportPage.value && !demandOnly.value) {
      downloadIntentReport(reportPage.value, report.value, sections.value);
    }
  } catch {
    ElMessage.error("报告导出失败，请重试。");
  } finally {
    exporting.value = false;
  }
};

// 榜单配置
const sections = computed(() => [
  {
    key: "seeds",
    icon: Histogram,
    title:
      "种子词维度聚类：用户问题在种子词 Top" +
      report.value.seeds.length +
      " 分布",
    groups: report.value.seeds,
    seed: true,
    filter: seedFilter,
  },
  {
    key: "topics",
    icon: PieChart,
    title: "用户问题：总主题分布",
    groups: report.value.topics,
    seed: false,
    filter: topicFilter,
  },
]);

watch(
  [demandOnly, () => route.params.reportId],
  () => {
    load();
  },
  { immediate: true },
);
</script>

<style scoped src="./report.css"></style>
