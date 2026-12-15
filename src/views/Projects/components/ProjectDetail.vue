<template>
  <!-- 项目详情页 -->
  <section class="project-detail">
    <p
      v-if="detailLoading && !detail"
      class="detail-meta"
    >
      正在加载诊断报告…
    </p>
    <!-- 项目详情错误提示 -->
    <ErrorBar
      v-else-if="detailError"
      :message="detailError"
      @retry="loadDetail"
    />
    <!-- 项目详情元数据 -->
    <p
      v-else-if="detail"
      class="detail-meta"
    >
      <strong>{{ detail.project_name }}</strong>
      <ElTag
        :type="getProjectStatus(detail.project_status)?.tagType || 'info'"
        size="small"
        round
      >
        {{ getProjectStatus(detail.project_status)?.text || "—" }}
      </ElTag>
      <span>品牌：{{ detail.conv_term || "—" }}</span>
      <span>项目编号：{{ detail.project_id }}</span>
      <span>创建人：{{ detail.create_user || "—" }}</span>
      <span>创建时间：{{ formatDateTime(detail.create_at) }}</span>
    </p>

    <!-- 项目详情诊断报告 -->
    <div
      v-if="detail && !detailError"
      class="chat-panel"
    >
      <div class="chat-heading">
        <strong>诊断报告</strong>
        <!-- 诊断报告切换选项，显示创建过程或诊断结果 -->
        <ElRadioGroup
          v-model="section"
          @change="loadProcess"
        >
          <ElRadioButton value="process">创建过程</ElRadioButton>
          <ElRadioButton value="results">诊断结果</ElRadioButton>
        </ElRadioGroup>
      </div>

      <div
        v-if="section === 'process'"
        class="chat-log"
      >
        <p class="field-text">输入产品/品牌：{{ detail.project_name }}</p>
        <article class="panel-card">
          <header class="panel-head">
            <strong>品牌资料</strong>
            <span
              v-if="profile"
              class="panel-status"
            >
              已确认
            </span>
          </header>
          <p
            v-if="profileLoading"
            class="step-hint"
          >
            正在加载品牌资料…
          </p>
          <ErrorBar
            v-else-if="profileError"
            :message="profileError"
            @retry="loadProfile"
          />
          <template v-else-if="profile">
            <div class="field">
              <span class="field-label">品牌简介</span>
              <p class="field-text">
                {{ profile.brand_introduction || "暂未提供" }}
              </p>
            </div>
            <div class="field">
              <span class="field-label">产品调研</span>
              <p class="field-text">
                {{ profile.product_research || "暂未提供" }}
              </p>
            </div>
            <div class="field">
              <span class="field-label">行业及竞品</span>
              <p class="field-text">
                {{ profile.industry_and_competitors || "暂未提供" }}
              </p>
            </div>
            <div class="field">
              <span class="field-label">相关搜索词</span>
              <p class="field-text">
                {{ profile.brand_terms || "暂未提供" }}
              </p>
            </div>
            <div
              v-if="profile.product_specs?.length"
              class="field"
            >
              <span class="field-label">产品参数</span>
              <p class="field-specs">
                <span
                  v-for="spec in profile.product_specs"
                  :key="spec.label"
                >
                  {{ spec.label }}：{{ spec.value }}
                </span>
              </p>
            </div>
            <p
              v-if="profile.website"
              class="field-link"
            >
              官网：
              <a
                :href="profile.website"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ profile.website }}
              </a>
            </p>
          </template>
        </article>
        <article class="panel-card">
          <header class="panel-head">
            <strong>监测计划</strong>
            <span
              v-if="config?.questions?.length && config?.platforms?.length"
              class="panel-status"
            >
              已确认
            </span>
          </header>
          <p
            v-if="configLoading"
            class="step-hint"
          >
            正在加载监测配置…
          </p>
          <ErrorBar
            v-else-if="configError"
            :message="configError"
            @retry="loadConfig"
          />
          <template v-else-if="config">
            <div class="field">
              <span class="field-label">监测问题</span>
              <template v-if="config.questions?.length">
                <p
                  v-for="question in config.questions"
                  :key="question.id"
                  class="field-text"
                >
                  {{ question.text }}
                </p>
              </template>
              <p
                v-else
                class="field-text"
              >
                还未配置监测问题
              </p>
            </div>
            <div class="field">
              <span class="field-label">监测平台</span>
              <p
                v-if="!config.platforms?.length"
                class="field-text"
              >
                还未配置监测平台
              </p>
              <p
                v-else
                class="field-platforms"
              >
                <PlatformChips :platforms="config.platforms" />
              </p>
            </div>
            <div class="field">
              <span class="field-label">监测周期</span>
              <p class="field-text">
                {{ formatDateRange(config.start_date, config.end_date) }}
              </p>
            </div>
          </template>
        </article>
      </div>

      <!-- 项目详情诊断结果 -->
      <div
        v-else
        class="chat-log"
      >
        <p
          v-if="roundList.loading && !roundList.lists.length"
          class="detail-hint"
        >
          正在加载监测轮次…
        </p>
        <ErrorBar
          v-else-if="roundList.error"
          :message="roundList.error"
          @retry="loadRounds"
        />
        <p
          v-else-if="!roundList.lists.length"
          class="detail-hint"
        >
          暂无诊断轮次。
        </p>
        <article
          v-for="round in roundList.lists"
          :key="round.round_id"
          class="panel-card"
        >
          <header class="panel-head">
            <strong>第 {{ round.round_no }} 轮诊断</strong>
            <ElTag
              :type="getProjectStatus(round.status)?.tagType || 'info'"
              size="small"
              round
            >
              {{ getProjectStatus(round.status)?.text || "—" }}
            </ElTag>
          </header>
          <p class="field-text">
            {{ formatDateTime(round.round_time) }} · 监测问题：{{
              round.question
            }}
          </p>
          <p
            v-if="round.platforms?.length"
            class="field-platforms"
          >
            <PlatformChips :platforms="round.platforms" />
          </p>

          <p
            v-if="round.status === 'running'"
            class="step-hint"
          >
            正在诊断各平台回答，本轮完成后展示结果。
          </p>
          <p
            v-else-if="round.status === 'pending'"
            class="step-hint"
          >
            开始日期未到，本轮监测待开始。
          </p>
          <MonitorResultTable
            v-else-if="round.status === 'completed'"
            class="round-table"
            :rows="round.results || []"
          />
        </article>

        <div
          v-if="!roundList.error && (!roundList.loading || roundList.lists.length)"
          class="detail-actions"
        >
          <div class="detail-actions__copy">
            <p class="detail-actions__title">{{ progressTitle }}</p>
            <p class="detail-actions__hint">
              {{
                canOptimize
                  ? "可根据已完成的诊断结果制定优化策略。"
                  : "请先完成诊断并获取结果。"
              }}
            </p>
          </div>
          <div class="detail-actions__buttons">
            <ElButton
              type="primary"
              @click="goOptimize"
            >
              制定优化策略
            </ElButton>
            <ElButton
              :loading="monitoring"
              :disabled="latestRound?.status !== 'completed'"
              @click="continueMonitoring"
            >
              继续下一轮监测
            </ElButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElMessage,
  ElRadioButton,
  ElRadioGroup,
  ElTag,
} from "element-plus";
import { getProjectStatus } from "../../../utils/projectStatus.js";
import {
  getProjectBrandProfile,
  getProjectDetail,
  getProjectMonitorConfig,
  getProjectMonitorRounds,
} from "../../../apis/project.js";
import {
  getBrandMonitorProject,
  startBrandMonitorRound,
} from "../../../apis/brand.js";
import { useReportSection } from "../../../hooks/useReportSection.js";
import { currentUser } from "../../../stores/modules/account.js";
import { formatDateRange, formatDateTime } from "../../../utils/dateFormat.js";
import ErrorBar from "../../../components/ErrorBar.vue";
import MonitorResultTable from "../../../components/MonitorResultTable.vue";
import PlatformChips from "../../../components/PlatformChips.vue";

/**
 * 项目详情页
 * @param projectId 项目 ID
 */
const props = defineProps({
  projectId: {
    type: [String, Number],
    required: true,
  },
});

const router = useRouter();

const section = ref("results"); // 诊断报告切换选项，显示创建过程或诊断结果
let disposed = false; // 组件卸载时设置为 true，避免重复请求
const monitoring = ref(false); // 继续下一轮监测按钮是否正在加载中
let refreshTimer = null; // 用于定时刷新诊断轮次的定时器

const {
  data: detail,
  loading: detailLoading,
  error: detailError,
  load: loadDetail,
} = useReportSection(getProjectDetail, props.projectId, "诊断报告");

// 项目详情品牌资料
const {
  data: profile,
  loading: profileLoading,
  error: profileError,
  load: loadProfile,
} = useReportSection(getProjectBrandProfile, props.projectId, "品牌资料");

// 项目详情监测配置
const {
  data: config,
  loading: configLoading,
  error: configError,
  load: loadConfig,
} = useReportSection(getProjectMonitorConfig, props.projectId, "监测配置");

// 诊断轮次列表
const roundList = reactive({
  lists: [],
  loading: false,
  error: "",
});
const latestRound = computed(() => roundList.lists[0]);
const canOptimize = computed(() =>
  roundList.lists.some(
    (round) => round.status === "completed" && round.results?.length,
  ),
);
const progressTitle = computed(() => {
  const round = latestRound.value;
  if (!round) return "暂无诊断结果";
  if (round.status === "completed") return "本轮诊断已完成";
  return getProjectStatus(round.status)?.text || "—";
});

const loadProcess = (value) => {
  if (value !== "process") return;
  if (!profile.value) loadProfile();
  if (!config.value) loadConfig();
};

const loadRounds = () => {
  if (roundList.loading) return;
  clearTimeout(refreshTimer);
  roundList.loading = true;
  roundList.error = "";
  return getProjectMonitorRounds({ project_id: props.projectId })
    .then((response) => {
      if (disposed) return;
      if (response.code === 200) {
        const wasRunning = latestRound.value?.status === "running";
        roundList.lists = response.data.lists;
        if (latestRound.value?.status === "running") {
          refreshTimer = setTimeout(loadRounds, 1500);
        } else if (wasRunning) {
          loadDetail();
        }
      }
    })
    .catch((error) => {
      roundList.error = error.message || "诊断轮次加载失败，请重试。";
    })
    .finally(() => {
      roundList.loading = false;
    });
};

const goOptimize = () => {
  if (!canOptimize.value) {
    ElMessage.warning("请先完成诊断并获取结果。");
    return;
  }
  router.push({
    path: "/optimization",
    query: { project: props.projectId },
  });
};

const continueMonitoring = () => {
  if (monitoring.value || latestRound.value?.status !== "completed") return;
  monitoring.value = true;
  const userId = currentUser.value.id;
  getBrandMonitorProject({
    userId,
    projectId: props.projectId,
  })
    .then((response) => {
      if (disposed) return;
      if (response.code === 200) {
        const project = response.data;
        return startBrandMonitorRound({
          userId,
          projectId: project.id,
          roundId: crypto.randomUUID(),
          config: project.monitor,
          brand: project.brand,
          events: project.events,
        });
      }
    })
    .then((response) => {
      if (disposed || !response) return;
      if (response.code === 200) {
        return Promise.all([loadDetail(), loadRounds()]);
      }
    })
    .catch((error) => {
      ElMessage.error(error.message || "发起监测失败，请重试。");
    })
    .finally(() => {
      monitoring.value = false;
    });
};

onMounted(() => {
  loadDetail();
  loadRounds();
});

onUnmounted(() => {
  disposed = true;
  clearTimeout(refreshTimer);
});
</script>

<style scoped>
.project-detail {
  display: flex;
  flex-direction: column;
  gap: var(--geo-page-margin);
  width: 100%;
}

.detail-hint {
  margin: 12px 0 0;
  padding: 10px 14px;
  background: none;
}

.chat-panel {
  display: flex;
  flex-direction: column;
  height: clamp(420px, calc(100vh - 250px), 820px);
  height: clamp(420px, calc(100dvh - 250px), 820px);
  overflow: hidden;
  border-radius: var(--geo-card-radius);
  background: #fff;
  box-shadow: rgba(34, 34, 34, 0.1) 0 2px 4px 0;
}

.chat-heading {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 20px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.chat-log {
  flex: 1 1 auto;
  min-height: 0;
  padding: 8px var(--geo-padding) var(--geo-padding);
  overflow-y: auto;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 12px 0 0;
  padding: 12px 14px;
  border: 1px solid #e3ebff;
  border-radius: 12px;
  background: #f7faff;
}

.detail-actions__copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.detail-actions__title {
  margin: 0;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.detail-actions__hint {
  margin: 0;
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.detail-actions__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.panel-card {
  margin-top: 12px;
  padding: var(--geo-padding);
}

.panel-card .field:last-of-type {
  margin-bottom: 0;
}

.field-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
}

.field-link {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  overflow-wrap: anywhere;
}

.field-link a {
  color: #2f6bff;
  text-decoration: none;
}

.field-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0;
}

.step-hint {
  margin: 8px 0 0;
}

.round-table {
  margin-top: 10px;
}
</style>
