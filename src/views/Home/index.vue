<template>
  <!-- 工作台 -->
  <section class="home-page">
    <header class="header-container">
      <div>
        <h1 class="header-title">首页概览</h1>
      </div>
      <div>
        <ElButton
          v-if="dashboard.projects.length && !dashboard.error"
          type="primary"
          @click="openRoute('/projects')"
        >
          查看诊断报告
        </ElButton>
        <ElButton
          :loading="dashboard.loading"
          @click="loadDashboard"
        >
          刷新数据
        </ElButton>
      </div>
    </header>

    <ErrorBar
      v-if="dashboard.error"
      :message="dashboard.error"
      @retry="loadDashboard"
    />

    <!-- 4个 KPI 卡片 -->
    <template v-else>
      <div
        v-loading="dashboard.loading"
        class="kpi-grid"
      >
        <!-- 监测中项目 -->
        <article class="kpi-card">
          <div class="kpi-head">
            <span class="kpi-label">监测中项目</span>
            <ElIcon class="kpi-icon kpi-icon--blue">
              <Monitor />
            </ElIcon>
          </div>
          <div class="kpi-value">
            <strong>{{ runningProjectCount }}</strong>
            <span class="kpi-unit">个</span>
          </div>
        </article>

        <!-- 近 7 天平均品牌提及率 -->
        <article class="kpi-card">
          <div class="kpi-head">
            <span class="kpi-label">近 7 天平均品牌提及率</span>
            <ElIcon class="kpi-icon kpi-icon--purple">
              <TrendCharts />
            </ElIcon>
          </div>
          <div class="kpi-value">
            <strong>
              {{
                dashboard.kpi.brandMentionRate === null
                  ? "—"
                  : dashboard.kpi.brandMentionRate
              }}
            </strong>
            <span
              v-if="dashboard.kpi.brandMentionRate !== null"
              class="kpi-unit"
            >
              %
            </span>
          </div>
        </article>

        <!-- 官网引用率 -->
        <article class="kpi-card">
          <div class="kpi-head">
            <span class="kpi-label">官网引用率</span>
            <ElIcon class="kpi-icon kpi-icon--green">
              <Link />
            </ElIcon>
          </div>
          <div class="kpi-value">
            <strong>
              {{
                dashboard.kpi.officialCiteRate === null
                  ? "—"
                  : dashboard.kpi.officialCiteRate
              }}
            </strong>
            <span
              v-if="dashboard.kpi.officialCiteRate !== null"
              class="kpi-unit"
            >
              %
            </span>
          </div>
        </article>

        <!-- 待审核 / 待投放文章 -->
        <article class="kpi-card">
          <div class="kpi-head">
            <span class="kpi-label">待审核 / 待投放文章</span>
            <ElIcon class="kpi-icon kpi-icon--orange">
              <Tickets />
            </ElIcon>
          </div>
          <div class="kpi-value">
            <strong>
              {{ pendingReviewCount }} / {{ pendingDeliveryCount }}
            </strong>
            <span class="kpi-unit">篇</span>
          </div>
        </article>
      </div>

      <section class="list-container workflow-panel">
        <header class="workflow-header">
          <h2 class="panel-title">GEO 六步专业闭环</h2>
          <div class="workflow-legend">
            <span class="workflow-legend__item workflow-legend__item--start">
              启动阶段
            </span>
            <span class="workflow-legend__item workflow-legend__item--execute">
              执行闭环
            </span>
          </div>
        </header>
        <div class="workflow-track">
          <div
            v-for="(step, index) in workflowSteps"
            :key="step.title"
            class="workflow-step"
            :class="`workflow-step--${step.tone}`"
          >
            <div class="workflow-step__rail">
              <span class="workflow-step__badge">
                {{ String(index + 1).padStart(2, "0") }}
              </span>
              <span class="workflow-step__line" />
            </div>
            <strong class="workflow-step__title">{{ step.title }}</strong>
            <span class="workflow-step__subtitle">{{ step.subtitle }}</span>
          </div>
        </div>
      </section>

      <section
        v-if="!dashboard.projects.length && !dashboard.loading"
        class="list-container guide-panel"
      >
        <h2 class="panel-title">快速开始</h2>
        <p class="guide-desc">四步完成 AI 可见性诊断</p>
        <div class="guide-steps">
          <div
            v-for="(step, index) in guideSteps"
            :key="step.text"
            class="guide-step"
          >
            <span class="guide-index">{{ index + 1 }}</span>
            <ElIcon class="guide-icon">
              <component :is="step.icon" />
            </ElIcon>
            <span>{{ step.text }}</span>
          </div>
        </div>
        <ElButton
          type="primary"
          @click="openRoute('/brand-research')"
        >
          <ElIcon class="btn-icon">
            <Plus />
          </ElIcon>
          开始首次诊断
        </ElButton>
      </section>

      <div
        v-else-if="dashboard.projects.length"
        v-loading="dashboard.loading"
        class="work-grid"
      >
        <section class="list-container work-panel">
          <h2 class="panel-title">最近活跃项目</h2>
          <ul class="project-list">
            <li
              v-for="project in recentProjects"
              :key="project.project_id"
              class="project-item"
            >
              <div class="project-main">
                <div class="project-name">{{ project.project_name }}</div>
                <div class="project-meta">
                  <ElTag
                    :type="
                      getProjectStatus(project.project_status)?.tagType ||
                      'info'
                    "
                    size="small"
                  >
                    {{
                      getProjectStatus(project.project_status)?.text ||
                      "未知状态"
                    }}
                  </ElTag>
                  <span>{{ project.round_count || 0 }} 轮监测</span>
                  <span>{{ formatDate(project.create_at) }}</span>
                </div>
              </div>
              <div class="project-actions">
                <ElButton
                  link
                  type="primary"
                  @click="openRoute('/projects')"
                >
                  报告列表
                </ElButton>
                <ElButton
                  link
                  type="primary"
                  @click="openRoute('/optimization-results')"
                >
                  查看结果
                </ElButton>
                <ElButton
                  link
                  type="primary"
                  @click="openStrategy(project)"
                >
                  进入策略
                </ElButton>
              </div>
            </li>
          </ul>
        </section>

        <section class="list-container work-panel">
          <h2 class="panel-title">待办事项</h2>

          <div
            v-for="group in todoGroups"
            :key="group.key"
            class="todo-group"
          >
            <h3 class="todo-title">
              <ElIcon>
                <component :is="group.icon" />
              </ElIcon>
              {{ group.title }}
              <span class="todo-count">{{ group.todos.length }}</span>
            </h3>
            <ul class="todo-list">
              <li
                v-for="todo in group.todos"
                :key="todo.id"
              >
                <button
                  class="todo-item"
                  type="button"
                  @click="openRoute(todo.route)"
                >
                  <span class="todo-text">{{ todo.title }}</span>
                  <ElIcon>
                    <ArrowRight />
                  </ElIcon>
                </button>
              </li>
              <li
                v-if="!group.todos.length"
                class="todo-empty"
              >
                {{ group.empty }}
              </li>
            </ul>
          </div>
        </section>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive } from "vue";
import { useRouter } from "vue-router";
import { ElButton, ElIcon, ElTag } from "element-plus";
import {
  ArrowRight,
  DataAnalysis,
  EditPen,
  Link,
  MagicStick,
  Monitor,
  Plus,
  Promotion,
  RefreshRight,
  Search,
  Tickets,
  TrendCharts,
} from "@element-plus/icons-vue";
import ErrorBar from "../../components/ErrorBar.vue";
import { getProjectList } from "../../apis/project.js";
import { getArticleList } from "../../apis/content.js";
import { getOptimizationResults } from "../../apis/results.js";
import { getProjectStatus } from "../../utils/projectStatus.js";
import { formatDate } from "../../utils/dateFormat.js";

const router = useRouter();

// 工作台汇总数据
const dashboard = reactive({
  loading: false,
  error: "",
  projects: [],
  articles: [],
  results: [],
  kpi: {
    brandMentionRate: null,
    officialCiteRate: null,
  },
});
let requestId = 0;

const guideSteps = [
  { text: "输入产品/品牌", icon: Search },
  { text: "确认诊断问句", icon: Monitor },
  { text: "配置平台与采样", icon: DataAnalysis },
  { text: "执行诊断", icon: MagicStick },
];

// 六步闭环流程，tone 对应启动/执行两阶段的配色。
const workflowSteps = [
  { title: "品牌资料", subtitle: "品牌、产品与竞品", tone: "start" },
  { title: "监测配置", subtitle: "问题、平台与周期", tone: "start" },
  { title: "基线诊断", subtitle: "首轮监测与问题分析", tone: "start" },
  { title: "优化策略", subtitle: "目标与行动", tone: "execute" },
  { title: "内容发布", subtitle: "内容生产与媒体投放", tone: "execute" },
  { title: "效果复测", subtitle: "对比基线与持续优化", tone: "execute" },
];

// 加载工作台数据
const loadDashboard = () => {
  const currentId = ++requestId;
  dashboard.loading = true;
  dashboard.error = "";
  Promise.all([
    getProjectList({ page: 1, page_size: 1000 }),
    getArticleList(),
    getOptimizationResults(),
  ])
    .then(([projectRes, articleRes, resultRes]) => {
      if (currentId !== requestId) return;
      if (
        projectRes.code === 200 &&
        articleRes.code === 200 &&
        resultRes.code === 200
      ) {
        dashboard.projects = projectRes.data.lists;
        dashboard.articles = articleRes.data.lists;
        dashboard.results = resultRes.data.lists;
        dashboard.kpi = resultRes.data.kpi;
      }
    })
    .catch(() => {
      if (currentId === requestId) {
        dashboard.error = "工作台数据加载失败，请重试。";
      }
    })
    .finally(() => {
      if (currentId === requestId) dashboard.loading = false;
    });
};

const runningProjectCount = computed(
  () =>
    dashboard.projects.filter((item) => item.project_status === "running")
      .length,
);

const pendingReviewCount = computed(
  () =>
    dashboard.articles.filter((item) =>
      ["草稿", "审核未通过"].includes(item.status),
    ).length,
);

const pendingDeliveryCount = computed(
  () => dashboard.articles.filter((item) => item.status === "审核通过").length,
);

const recentProjects = computed(() =>
  [...dashboard.projects]
    .sort((a, b) => String(b.create_at).localeCompare(String(a.create_at)))
    .slice(0, 5),
);

const reviewTodos = computed(() =>
  dashboard.articles
    .filter((item) => ["草稿", "审核未通过"].includes(item.status))
    .slice(0, 5)
    .map((item) => ({
      id: item.article_id,
      title: item.title,
      route: {
        path: "/content-production",
        query: { article: item.article_id },
      },
    })),
);

const deliveryTodos = computed(() =>
  dashboard.articles
    .filter((item) => item.status === "审核通过")
    .slice(0, 5)
    .map((item) => ({
      id: item.article_id,
      title: item.title,
      route: { path: "/media-delivery", query: { article: item.article_id } },
    })),
);

const retestTodos = computed(() =>
  dashboard.results
    .filter((item) => item.status === "待复测")
    .slice(0, 5)
    .map((item) => ({
      id: item.id,
      title: item.question || item.brand,
      route: {
        path: "/optimization",
        query: { project: item.projectId, strategy: item.strategyId },
      },
    })),
);

// 待办分组
const todoGroups = computed(() => [
  {
    key: "review",
    icon: EditPen,
    title: "待审核文章",
    empty: "暂无待审核文章",
    todos: reviewTodos.value,
  },
  {
    key: "delivery",
    icon: Promotion,
    title: "待投放文章",
    empty: "暂无待投放文章",
    todos: deliveryTodos.value,
  },
  {
    key: "retest",
    icon: RefreshRight,
    title: "待复测策略",
    empty: "暂无待复测策略",
    todos: retestTodos.value,
  },
]);

const openStrategy = (project) => {
  router.push({
    path: "/optimization",
    query: { project: project.project_id },
  });
};

const openRoute = (route) => {
  router.push(route);
};

onMounted(loadDashboard);
</script>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.home-page .header-container {
  margin-bottom: 0;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 18px;
  border: 1px solid #e8eefb;
  border-radius: var(--geo-card-radius);
  background: #fff;
  box-shadow: var(--geo-shadow-card);
}

.kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.kpi-icon {
  padding: 7px;
  border-radius: 9px;
  font-size: var(--geo-font-size-base);
}

.kpi-icon--blue {
  background: #eef4ff;
  color: #2f6bff;
}

.kpi-icon--purple {
  background: #f3efff;
  color: #8b5cf6;
}

.kpi-icon--green {
  background: #e8faf5;
  color: #0d9f77;
}

.kpi-icon--orange {
  background: #fff5e8;
  color: #e08c1a;
}

.kpi-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.kpi-value strong {
  color: #1e293b;
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
}

.kpi-unit {
  color: var(--geo-text-tag);
  font-size: var(--geo-font-size-base);
}

.workflow-panel {
  padding-bottom: 16px;
}

.workflow-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.workflow-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.workflow-legend__item {
  padding: 1px 10px;
  border-radius: 999px;
  font-size: var(--geo-font-size-base);
  line-height: 22px;
}

.workflow-legend__item--start {
  background: #eef4ff;
  color: #2f6bff;
}

.workflow-legend__item--execute {
  background: #e8f8f1;
  color: #0d9f77;
}

.workflow-track {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  margin-top: 18px;
}

.workflow-step {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding-right: 8px;
}

.workflow-step__rail {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.workflow-step__badge {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: var(--geo-font-size-base);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.workflow-step--start .workflow-step__badge {
  background: linear-gradient(135deg, #e6eeff, #f5f8ff);
  box-shadow: inset 0 0 0 1px #d3e0ff;
  color: #2f6bff;
}

.workflow-step--execute .workflow-step__badge {
  background: linear-gradient(135deg, #dcf4e9, #f1fbf7);
  box-shadow: inset 0 0 0 1px #c4ecdc;
  color: #0d9f77;
}

.workflow-step__line {
  position: relative;
  flex: 1 1 auto;
  height: 2px;
  margin-left: 8px;
  border-radius: 2px;
  background: linear-gradient(90deg, #d7e2ff, #eef3ff);
}

.workflow-step--execute .workflow-step__line {
  background: linear-gradient(90deg, #c9ecde, #eefaf5);
}

.workflow-step__line::after {
  position: absolute;
  top: 50%;
  right: 0;
  width: 6px;
  height: 6px;
  border-top: 2px solid #bfd2fa;
  border-right: 2px solid #bfd2fa;
  content: "";
  transform: translateY(-50%) rotate(45deg);
}

.workflow-step--execute .workflow-step__line::after {
  border-color: #aee3d0;
}

.workflow-step:last-child .workflow-step__line {
  display: none;
}

.workflow-step__title {
  overflow: hidden;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.workflow-step__subtitle {
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
  line-height: 1.5;
  width: 100%;
  overflow-wrap: anywhere;
}

.guide-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.panel-title {
  margin: 0;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.guide-desc {
  margin: 0;
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.guide-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.guide-step {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border: 1px solid #e8eefb;
  border-radius: 10px;
  background: #f7f9ff;
  font-size: var(--geo-font-size-base);
}

.guide-index {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--geo-color-primary);
  color: #fff;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.guide-icon {
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
}

.btn-icon {
  margin-right: 5px;
}

.work-grid {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 3fr);
  gap: 12px;
}

.work-panel {
  min-width: 0;
}

.project-list,
.todo-list {
  padding: 0;
  margin: 12px 0 0;
  list-style: none;
}

.project-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 0;
  border-bottom: 1px solid var(--pure-border-color);
}

.project-item:last-child {
  border-bottom: 0;
}

.project-main {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.project-name {
  overflow: hidden;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  color: var(--geo-text-tag);
  font-size: var(--geo-font-size-base);
}

.project-actions {
  display: flex;
  flex-shrink: 0;
  gap: 2px;
}

.todo-group + .todo-group {
  padding-top: 14px;
  border-top: 1px solid var(--pure-border-color);
}

.todo-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 16px 0 4px;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.todo-title .el-icon {
  color: var(--geo-color-primary);
}

.todo-count {
  margin-left: auto;
  padding: 0 6px;
  border-radius: 8px;
  background: #eef4ff;
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
}

.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 7px 4px;
  border: 0;
  background: transparent;
  color: #334155;
  font-size: var(--geo-font-size-base);
  text-align: left;
  cursor: pointer;
}

.todo-item:hover {
  color: var(--geo-color-primary);
}

.todo-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.todo-empty {
  padding: 7px 4px;
  color: var(--geo-text-tag);
  font-size: var(--geo-font-size-base);
}

@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .work-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 900px) {
  .workflow-track {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    row-gap: 18px;
  }

  .workflow-step:nth-child(3n) .workflow-step__line {
    display: none;
  }
}

@media (max-width: 768px) {
  .home-page {
    gap: 12px;
  }

  .kpi-card {
    padding: 12px 14px;
  }

  .kpi-value strong {
    font-size: 20px;
  }

  .workflow-track {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .workflow-step:nth-child(3n) .workflow-step__line {
    display: block;
  }

  .workflow-step:nth-child(2n) .workflow-step__line {
    display: none;
  }
}
</style>
