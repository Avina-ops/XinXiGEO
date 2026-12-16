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

    <!-- 诊断报告容器 -->
    <div
      v-if="detail && !detailError"
      class="chat-panel"
      :class="{ 'chat-panel--results': section === 'results' }"
    >
      <div class="chat-heading">
        <div class="chat-heading__title">
          <strong>诊断报告</strong>
          <span
            v-if="detail.create_at"
            class="chat-heading__time"
          >
            创建时间： {{ formatDateTime(detail.create_at) }}
          </span>
        </div>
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
          <ReportProfile
            v-else-if="profile"
            :profile="profile"
          />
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
                  <span class="intent">
                    {{ question.intentLabel }}
                  </span>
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
              <span class="field-label">采集方式</span>
              <p class="field-text">
                {{ config.capture_label }} · 每题每平台
                {{ config.sample_count }} 次
              </p>
            </div>
            <div class="field">
              <span class="field-label">
                监测周期 · {{ config.schedule_label }}
              </span>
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
          v-else-if="round"
          class="round-content"
        >
          <header class="panel-head">
            <ElSelect
              v-model="selectedId"
              aria-label="选择诊断轮次"
              class="round-select"
            >
              <ElOption
                v-for="item in roundList.lists"
                :key="item.round_id"
                :value="item.round_id"
                :label="
                  '第 ' +
                  item.round_no +
                  ' 轮诊断 · ' +
                  formatDateTime(item.round_time) +
                  ' · ' +
                  (getProjectStatus(item.status)?.text || '—')
                "
              />
            </ElSelect>
            <span class="round-platforms">
              <PlatformChips :platforms="round.platforms" />
            </span>
          </header>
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
          <ElButton
            v-if="!round.results?.length && completedRound"
            type="primary"
            link
            @click="selectedId = completedRound.round_id"
          >
            查看最近已完成的第 {{ completedRound.round_no }} 轮报告
          </ElButton>
          <MonitorResultTable
            v-if="round.results?.length"
            :key="round.round_id"
            :rows="round.results"
            show-question
          />
          <p
            v-else-if="round.status === 'completed'"
            class="detail-hint"
          >
            本轮暂无有效回答。
          </p>
          <p
            v-if="!round.results?.length"
            class="field-text"
          >
            监测问题：{{ round.question }}
          </p>
        </article>

        <div
          v-if="
            !roundList.error && (!roundList.loading || roundList.lists.length)
          "
          class="detail-actions"
        >
          <div class="detail-actions__copy">
            <p class="detail-actions__title">{{ progressTitle }}</p>
            <p class="detail-actions__hint">
              {{
                completedRound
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
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElMessage,
  ElRadioButton,
  ElRadioGroup,
  ElSelect,
  ElOption,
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
import ReportProfile from "./ReportProfile.vue";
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
const emit = defineEmits(["detail-change"]);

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
const selectedId = ref(null);
const round = computed(() =>
  roundList.lists.find((item) => item.round_id === selectedId.value),
);
const completedRound = computed(() =>
  roundList.lists.find(
    (round) => round.status === "completed" && round.results?.length,
  ),
);
const progressTitle = computed(() => {
  if (!round.value) return "暂无诊断结果";
  if (round.value.status === "completed") return "本轮诊断已完成";
  return getProjectStatus(round.value.status)?.text || "—";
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
  return getProjectMonitorRounds({
    project_id: props.projectId,
  })
    .then((response) => {
      if (disposed) return;
      if (response.code === 200) {
        const wasRunning = latestRound.value?.status === "running";
        roundList.lists = response.data.lists;
        // 当前选择失效时回到最新轮次
        if (!round.value) {
          selectedId.value = latestRound.value?.round_id;
        }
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
  if (!completedRound.value) {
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
        // 新一轮开始后，刷新完成时切换到最新轮次
        return Promise.all([loadDetail(), loadRounds()]).then(() => {
          if (disposed) return;
          selectedId.value = latestRound.value?.round_id;
        });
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

// 将项目名称与状态同步给页面标题区。
watch(
  detail,
  (value) => {
    emit(
      "detail-change",
      value
        ? {
            project_name: value.project_name,
            project_status: value.project_status,
          }
        : null,
    );
  },
  { immediate: true },
);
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
  min-width: 0;
  border-radius: var(--geo-card-radius);
  background: #fff;
  box-shadow: rgba(34, 34, 34, 0.1) 0 2px 4px 0;
}

.chat-heading {
  display: flex;
  flex-wrap: wrap;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 20px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.chat-heading__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  min-width: 0;
  font-size: var(--geo-font-size-base);
}

.chat-heading__title strong {
  font-size: var(--geo-font-size-base);
}

.chat-heading__time {
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
  font-weight: 400;
}

.chat-panel--results {
  gap: 16px;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.chat-panel--results .chat-heading {
  padding: 13px 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

.chat-panel--results .chat-log {
  padding: 0;
}

.chat-panel--results .round-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat-panel--results .round-content > .panel-head {
  margin: 0;
  padding: 12px 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

.chat-panel--results .detail-actions {
  margin: 0;
}

.chat-log {
  flex: 1 1 auto;
  min-height: 0;
  padding: 8px var(--geo-padding) var(--geo-padding);
  min-width: 0;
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

.intent {
  margin-right: 8px;
  color: #315abd;
}

.panel-head {
  flex-wrap: wrap;
  gap: 12px;
}

.round-select {
  width: min(100%, 340px);
}

.round-platforms {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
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
</style>
