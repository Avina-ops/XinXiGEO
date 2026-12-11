<template>
  <section class="project-detail">
    <p
      v-if="detailLoading"
      class="detail-meta"
    >
      正在加载项目信息…
    </p>
    <p
      v-else-if="detailError"
      class="error-bar"
      role="alert"
    >
      <span>{{ detailError }}</span>
      <ElButton
        link
        type="primary"
        @click="loadDetail"
      >
        重试
      </ElButton>
    </p>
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

    <div class="chat-panel">
      <div class="chat-heading">
        <div class="chat-heading-title">
          <strong>品牌分析助手</strong>
          <span class="chat-heading-sub">GEO 调研 · 监测 · 优化一体化</span>
        </div>
        <span class="history-badge">历史记录</span>
      </div>

      <div
        ref="chatLog"
        class="chat-log"
      >
        <div class="msg-row">
          <span
            class="msg-avatar"
            aria-hidden="true"
          >
            GEO
          </span>
          <div class="msg-body">
            <div class="bubble">
              你好，我是新熙GEO
              品牌分析助手。告诉我你想调研的产品，我来帮你梳理品牌简介、产品信息、行业竞品和相关搜索词。
            </div>
          </div>
        </div>

        <div class="msg-row msg-row--user">
          <div class="bubble">{{ productName }}</div>
        </div>

        <div class="msg-row">
          <span
            class="msg-avatar"
            aria-hidden="true"
          >
            GEO
          </span>
          <div class="msg-body">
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
              <p
                v-else-if="profileError"
                class="error-bar"
                role="alert"
              >
                <span>{{ profileError }}</span>
                <ElButton
                  link
                  type="primary"
                  @click="loadProfile"
                >
                  重试
                </ElButton>
              </p>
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
          </div>
        </div>

        <div class="msg-row msg-row--user">
          <div class="bubble">确认品牌资料，配置监测</div>
        </div>

        <div class="msg-row">
          <span
            class="msg-avatar"
            aria-hidden="true"
          >
            GEO
          </span>
          <div class="msg-body">
            <article class="panel-card">
              <header class="panel-head">
                <strong>本轮监测项目计划</strong>
                <span
                  v-if="config?.questions?.length"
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
              <p
                v-else-if="configError"
                class="error-bar"
                role="alert"
              >
                <span>{{ configError }}</span>
                <ElButton
                  link
                  type="primary"
                  @click="loadConfig"
                >
                  重试
                </ElButton>
              </p>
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
                    还未选择监测平台
                  </p>
                  <p
                    v-else
                    class="field-platforms"
                  >
                    <span
                      v-for="name in config.platforms"
                      :key="name"
                      class="platform-chip"
                      :style="{ '--platform-color': platformColor(name) }"
                    >
                      <span class="platform-chip__dot"></span>{{ name }}
                    </span>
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
        </div>

        <div class="msg-row msg-row--user">
          <div class="bubble">确认监测配置并执行</div>
        </div>

        <p
          v-if="roundsLoading"
          class="detail-hint"
        >
          正在加载监测轮次…
        </p>
        <p
          v-else-if="roundsError"
          class="error-bar"
          role="alert"
        >
          <span>{{ roundsError }}</span>
          <ElButton
            link
            type="primary"
            @click="loadRounds"
          >
            重试
          </ElButton>
        </p>
        <p
          v-else-if="!rounds.length"
          class="detail-hint"
        >
          该项目暂无监测轮次记录。
        </p>

        <template
          v-for="round in rounds"
          :key="round.round_id"
        >
          <div class="msg-row">
            <span
              class="msg-avatar"
              aria-hidden="true"
            >
              GEO
            </span>
            <div class="msg-body">
              <article class="panel-card">
                <header class="panel-head">
                  <strong>第 {{ round.round_no }} 轮监测</strong>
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
                  <span
                    v-for="name in round.platforms"
                    :key="name"
                    class="platform-chip"
                    :style="{ '--platform-color': platformColor(name) }"
                  >
                    <span class="platform-chip__dot"></span>{{ name }}
                  </span>
                </p>

                <p
                  v-if="round.status === 'running'"
                  class="step-hint"
                >
                  正在监测各平台回答，本轮完成后展示结果。
                </p>
                <p
                  v-else-if="round.status === 'pending'"
                  class="step-hint"
                >
                  开始日期未到，本轮监测待开始。
                </p>
                <MonitorResultTable
                  v-else
                  class="round-table"
                  :rows="round.results || []"
                  :sample-total="round.sampleTotal"
                />
              </article>
            </div>
          </div>
        </template>

        <div
          v-if="rounds.length"
          class="detail-actions"
        >
          <div class="detail-actions__copy">
            <p class="detail-actions__title">本轮监测已完成</p>
            <p class="detail-actions__hint">
              可基于本轮结果创建优化计划，或继续发起下一轮监测。
            </p>
          </div>
          <div class="detail-actions__buttons">
            <ElButton
              :disabled="monitoring"
              @click="goOptimize"
            >
              创建优化计划
            </ElButton>
            <ElButton
              type="primary"
              plain
              :loading="monitoring"
              :disabled="monitoring"
              @click="continueMonitoring"
            >
              继续下一轮监测
            </ElButton>
            <ElButton @click="backToList">查看项目记录</ElButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElButton, ElMessage, ElTag } from "element-plus";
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
import { currentUser } from "../../../stores/modules/account.js";
import { platformColor } from "../../../utils/platformTheme.js";
import { formatDateRange, formatDateTime } from "../../../utils/dateFormat.js";
import MonitorResultTable from "../../../components/MonitorResultTable.vue";

const props = defineProps({
  /** 当前回看的项目 ID。 */
  projectId: { type: [String, Number], required: true },
});

const router = useRouter();
const chatLog = ref(null);
const monitoring = ref(false);
let refreshTimer = null;
const detail = ref(null);
const detailLoading = ref(false);
const detailError = ref("");

const profile = ref(null);
const profileLoading = ref(false);
const profileError = ref("");

const config = ref(null);
const configLoading = ref(false);
const configError = ref("");

const rounds = ref([]);
const roundsLoading = ref(false);
const roundsError = ref("");

const productName = computed(
  () => profile.value?.product_name || detail.value?.conv_term || "未命名项目",
);

/** 滚动到底部 */
const scrollToBottom = () => {
  nextTick(() => {
    const log = chatLog.value;
    if (log) log.scrollTop = log.scrollHeight;
  });
};

/**
 * 加载项目基本信息。
 * @returns {Promise<void>} 无返回值。
 */
const loadDetail = () => {
  detailLoading.value = true;
  detailError.value = "";
  return getProjectDetail({ project_id: props.projectId })
    .then((resData) => {
      if (resData.code !== 200) {
        detailError.value = resData.message || "项目信息加载失败，请重试。";
        return;
      }
      detail.value = resData.data || null;
    })
    .catch(() => {
      detailError.value = "项目信息加载失败，请重试。";
    })
    .finally(() => {
      detailLoading.value = false;
    });
};

/**
 * 加载品牌资料。
 * @returns {Promise<void>} 无返回值。
 */
const loadProfile = () => {
  profileLoading.value = true;
  profileError.value = "";
  return getProjectBrandProfile({ project_id: props.projectId })
    .then((resData) => {
      if (resData.code !== 200) {
        profileError.value = resData.message || "品牌资料加载失败，请重试。";
        return;
      }
      profile.value = resData.data || null;
      scrollToBottom();
    })
    .catch(() => {
      profileError.value = "品牌资料加载失败，请重试。";
    })
    .finally(() => {
      profileLoading.value = false;
    });
};

/**
 * 加载监测配置。
 * @returns {Promise<void>} 无返回值。
 */
const loadConfig = () => {
  configLoading.value = true;
  configError.value = "";
  return getProjectMonitorConfig({ project_id: props.projectId })
    .then((resData) => {
      if (resData.code !== 200) {
        configError.value = resData.message || "监测配置加载失败，请重试。";
        return;
      }
      config.value = resData.data || null;
    })
    .catch(() => {
      configError.value = "监测配置加载失败，请重试。";
    })
    .finally(() => {
      configLoading.value = false;
    });
};

/**
 * 加载监测轮次记录。
 * @returns {Promise<void>} 无返回值。
 */
const loadRounds = () => {
  roundsLoading.value = true;
  roundsError.value = "";
  return getProjectMonitorRounds({ project_id: props.projectId })
    .then((resData) => {
      if (resData.code !== 200) {
        roundsError.value = resData.message || "监测轮次加载失败，请重试。";
        return;
      }
      const lists = resData.data?.lists || [];
      // 按轮次正序展示
      rounds.value = [...lists].sort((a, b) => a.round_no - b.round_no);
      scrollToBottom();
    })
    .catch(() => {
      roundsError.value = "监测轮次加载失败，请重试。";
    })
    .finally(() => {
      roundsLoading.value = false;
    });
};

/** 分别加载三段记录 */
const loadAll = () => {
  loadDetail();
  loadProfile();
  loadConfig();
  loadRounds();
};

/** 基于当前项目创建优化计划。 */
const goOptimize = () => {
  router.push({
    path: "/optimization",
    query: { project: props.projectId },
  });
};

/** 返回项目列表。 */
const backToList = () => {
  router.push("/projects");
};

/** 轮询单轮监测直到完成，随后刷新轮次列表。 */
const scheduleRoundRefresh = () => {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    getBrandMonitorProject({
      userId: currentUser.value?.id,
      projectId: props.projectId,
    })
      .then((resData) => {
        const pending = (resData.data?.rounds || []).some(
          (item) => item.status === "monitoring",
        );
        loadRounds();
        if (pending) scheduleRoundRefresh();
        else {
          monitoring.value = false;
          ElMessage.success("新一轮监测已完成。");
        }
      })
      .catch(() => {
        monitoring.value = false;
      });
  }, 1500);
};

/** 在当前项目直接发起下一轮监测。 */
const continueMonitoring = () => {
  if (monitoring.value) return;
  const userId = currentUser.value?.id;
  if (!userId) {
    ElMessage.warning("请先登录后再继续监测。");
    return;
  }
  monitoring.value = true;
  getBrandMonitorProject({ userId, projectId: props.projectId })
    .then((resData) => {
      const project = resData.data;
      if (!project) throw new Error("项目不存在，请返回列表刷新后重试。");
      return startBrandMonitorRound({
        userId,
        projectId: project.id,
        roundId: crypto.randomUUID(),
        config: project.monitor,
        brand: project.brand,
        events: project.events || [],
      });
    })
    .then((resData) => {
      if (resData.code !== 200)
        throw new Error(resData.message || "发起监测失败，请重试。");
      loadRounds();
      scheduleRoundRefresh();
    })
    .catch((error) => {
      monitoring.value = false;
      ElMessage.error(error?.message || "发起监测失败，请重试。");
    });
};

onMounted(loadAll);
onUnmounted(() => clearTimeout(refreshTimer));
watch(
  () => props.projectId,
  (value) => {
    if (value) loadAll();
  },
);
</script>

<style scoped>
.project-detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  margin: 0;
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.detail-meta strong {
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.detail-hint {
  margin: 12px 0 0 46px;
  padding: 10px 14px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.chat-panel {
  display: flex;
  flex-direction: column;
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

.chat-heading-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.chat-heading-title strong {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.chat-heading-sub {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.history-badge {
  flex: 0 0 auto;
  padding: 2px 10px;
  border-radius: 999px;
  background: #eef4ff;
  color: #2f6bff;
  font-size: var(--geo-font-size-base);
  line-height: 18px;
  white-space: nowrap;
}

.chat-log {
  flex: 1 1 auto;
  min-height: 0;
  padding: 18px 20px 20px;
  overflow-y: auto;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.msg-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 12px 0;
}

.msg-row--user {
  justify-content: flex-end;
}

.msg-avatar {
  display: grid;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 10px;
  background: linear-gradient(135deg, #4c8dff, #2f6bff);
  box-shadow: 0 4px 10px rgb(47 107 255 / 22%);
  color: #fff;
  font-size: var(--geo-font-size-base);
  font-weight: 700;
  letter-spacing: 0.5px;
}

.msg-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.bubble {
  width: 100%;
  padding: 11px 15px;
  border-radius: 10px;
  background: #f5f7fa;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  white-space: pre-line;
}

.msg-body > .bubble {
  width: fit-content;
  max-width: 100%;
}

.msg-row--user .bubble {
  width: fit-content;
  max-width: 100%;
  background: #eaf1ff;
  color: #1e3a8a;
  text-align: right;
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 12px 0 0 46px;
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
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 8px;
}

.panel-card {
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  background: #fff;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--el-border-color-lighter);
}

.panel-head strong {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.panel-status {
  color: var(--el-color-success);
  font-size: var(--geo-font-size-base);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}

.field:last-child {
  margin-bottom: 0;
}

.field-label {
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.field-text {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  white-space: pre-line;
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
  margin: 0 0 10px;
}

.step-hint {
  margin: 8px 0 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.round-table {
  margin-top: 10px;
}
</style>
