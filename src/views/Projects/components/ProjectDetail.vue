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
        >重试</ElButton
      >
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
          <span class="chat-heading-sub">GEO 调研 · 监控 · 优化一体化</span>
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
            >GEO</span
          >
          <div class="msg-body">
            <div class="bubble">
              你好！请输入要调研的产品名称，我会整理品牌简介、产品调研信息、行业及竞品信息和相关搜索词。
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
            >GEO</span
          >
          <div class="msg-body">
            <article class="panel-card">
              <header class="panel-head">
                <strong>品牌调研资料</strong>
                <span
                  v-if="profile"
                  class="panel-status"
                  >已确认</span
                >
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
                  >重试</ElButton
                >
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
                  官网：<a
                    :href="profile.website"
                    target="_blank"
                    rel="noopener noreferrer"
                    >{{ profile.website }}</a
                  >
                </p>
              </template>
            </article>
          </div>
        </div>

        <div class="msg-row msg-row--user">
          <div class="bubble">确认品牌资料，配置监控</div>
        </div>

        <div class="msg-row">
          <span
            class="msg-avatar"
            aria-hidden="true"
            >GEO</span
          >
          <div class="msg-body">
            <article class="panel-card">
              <header class="panel-head">
                <strong>本轮监控项目计划</strong>
                <span
                  v-if="config?.questions?.length"
                  class="panel-status"
                  >已确认</span
                >
              </header>
              <p
                v-if="configLoading"
                class="step-hint"
              >
                正在加载监控配置…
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
                  >重试</ElButton
                >
              </p>
              <template v-else-if="config">
                <div class="field">
                  <span class="field-label">监控问题</span>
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
                    还未配置监控问题
                  </p>
                </div>
                <div class="field">
                  <span class="field-label">监控平台</span>
                  <p
                    v-if="!config.platforms?.length"
                    class="field-text"
                  >
                    还未选择监控平台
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
                  <span class="field-label">监控周期</span>
                  <p class="field-text">
                    {{ formatDateRange(config.start_date, config.end_date) }}
                  </p>
                </div>
              </template>
            </article>
          </div>
        </div>

        <div class="msg-row msg-row--user">
          <div class="bubble">确认监控配置并执行</div>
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
            >重试</ElButton
          >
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
              >GEO</span
            >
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
                  {{ formatDateTime(round.round_time) }} · 监控问题：{{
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
                  正在监控各平台回答，本轮完成后展示结果。
                </p>
                <p
                  v-else-if="round.status === 'pending'"
                  class="step-hint"
                >
                  开始日期未到，本轮监测待开始。
                </p>
                <ElTable
                  v-else
                  :data="round.results || []"
                  size="small"
                  class="round-table"
                >
                  <ElTableColumn
                    prop="platform"
                    label="平台"
                    width="110"
                  />
                  <ElTableColumn
                    prop="competitor"
                    label="实际提到的竞品"
                    width="150"
                    show-overflow-tooltip
                  />
                  <ElTableColumn
                    label="品牌提及"
                    width="100"
                    align="center"
                  >
                    <template #default="{ row }">
                      <span
                        class="result-flag"
                        :class="
                          row.mentioned ? 'result-flag--yes' : 'result-flag--no'
                        "
                      >
                        {{ row.mentioned ? "提及" : "未提及" }}
                      </span>
                    </template>
                  </ElTableColumn>
                  <ElTableColumn
                    label="官网引用"
                    width="100"
                    align="center"
                  >
                    <template #default="{ row }">
                      <span
                        class="result-flag"
                        :class="
                          row.cited ? 'result-flag--yes' : 'result-flag--no'
                        "
                      >
                        {{ row.cited ? "已引用" : "未引用" }}
                      </span>
                    </template>
                  </ElTableColumn>
                  <ElTableColumn
                    prop="answer"
                    label="回答原文"
                    min-width="240"
                    show-overflow-tooltip
                  />
                </ElTable>
              </article>
            </div>
          </div>
        </template>

        <div
          v-if="rounds.length"
          class="msg-row msg-row--user"
        >
          <div class="bubble">继续监控：{{ rounds.at(-1).question }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { ElButton, ElTable, ElTableColumn, ElTag } from "element-plus";
import { getProjectStatus } from "../../../utils/projectStatus.js";
import {
  getProjectBrandProfile,
  getProjectDetail,
  getProjectMonitorConfig,
  getProjectMonitorRounds,
} from "../../../apis/project.js";
import { platformColor } from "../../../utils/platformTheme.js";
import { formatDateRange, formatDateTime } from "../../../utils/dateFormat.js";

const props = defineProps({
  /** 当前回看的项目 ID。 */
  projectId: { type: [String, Number], required: true },
});

const chatLog = ref(null);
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

/** 数据返回后滚动到对话底部，优先展示最新一轮监测。 */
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
 * 加载品牌调研资料。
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
 * 加载监控配置。
 * @returns {Promise<void>} 无返回值。
 */
const loadConfig = () => {
  configLoading.value = true;
  configError.value = "";
  return getProjectMonitorConfig({ project_id: props.projectId })
    .then((resData) => {
      if (resData.code !== 200) {
        configError.value = resData.message || "监控配置加载失败，请重试。";
        return;
      }
      config.value = resData.data || null;
    })
    .catch(() => {
      configError.value = "监控配置加载失败，请重试。";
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
      // 轮次按时间正序展示，保证“继续监控”气泡和滚动到底部的最新轮次顺序正确。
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

/** 三段记录分别对应一次接口请求，各自维护加载与失败状态。 */
const loadAll = () => {
  loadDetail();
  loadProfile();
  loadConfig();
  loadRounds();
};

onMounted(loadAll);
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
  font-size: 13px;
}

.detail-meta strong {
  color: #1e293b;
  font-size: 15px;
  font-weight: 600;
}

.detail-hint {
  margin: 12px 0 0 46px;
  padding: 10px 14px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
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
  font-size: 15px;
  font-weight: 600;
}

.chat-heading-sub {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.history-badge {
  flex: 0 0 auto;
  padding: 2px 10px;
  border-radius: 999px;
  background: #eef4ff;
  color: #2f6bff;
  font-size: 12px;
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
  font-size: 10px;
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
  font-size: 15px;
  font-weight: 600;
}

.panel-status {
  color: var(--el-color-success);
  font-size: 12px;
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
  font-size: 12px;
  font-weight: 600;
}

.field-text {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-line;
}

.field-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.field-link {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 13px;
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
  font-size: 12px;
}

.round-table {
  margin-top: 10px;
}

.round-table :deep(th.el-table__cell) {
  background: #f7f9ff;
  color: var(--geo-text-sub);
  font-weight: 600;
}

.result-flag {
  display: inline-block;
  padding: 0 7px;
  border-radius: 8px;
  font-size: 11px;
  line-height: 18px;
}

.result-flag--yes {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.result-flag--no {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}
</style>
