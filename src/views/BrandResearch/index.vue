<template>
  <section class="brand-page">
    <!-- 页面标题 -->
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>AI 推荐诊断</h1>
        <p>
          潜在客户向 AI 咨询你这类产品时，AI
          会不会提到你？推荐了谁？依据是什么？
        </p>
      </div>
      <ElButton
        class="restart-btn"
        :disabled="loading"
        @click="restartResearch"
      >
        <ElIcon>
          <Refresh />
        </ElIcon>
        <span>重新开始</span>
      </ElButton>
    </header>

    <!-- 对话面板 -->
    <div class="chat-panel">
      <div class="chat-heading">
        <div class="chat-heading-title">
          <strong>品牌分析助手</strong>
        </div>
        <ResearchSteps :active="currentStep" />
      </div>
      <div
        ref="chatLog"
        class="chat-log"
        role="log"
        aria-label="品牌分析对话"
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
              你好，我是新熙GEO品牌分析助手。告诉我你想诊断的产品或品牌，我来帮你梳理品牌简介、产品信息、行业竞品和相关搜索词。
            </div>
          </div>
        </div>

        <!-- 引导面板 -->
        <div
          v-if="!turns.length"
          class="guide-panel"
        >
          <div class="guide-head">
            <ElIcon>
              <InfoFilled />
            </ElIcon>
            <strong>四步完成 AI 推荐诊断</strong>
          </div>
          <div class="guide-steps">
            <template
              v-for="(step, index) in guideSteps"
              :key="step.title"
            >
              <div class="guide-step">
                <span class="guide-icon">
                  <ElIcon>
                    <component :is="step.icon" />
                  </ElIcon>
                </span>
                <span class="guide-copy">
                  <strong>{{ step.title }}</strong>
                  <small>{{ step.desc }}</small>
                </span>
              </div>
              <span
                v-if="index < guideSteps.length - 1"
                class="guide-arrow"
                aria-hidden="true"
              >
                <ElIcon>
                  <ArrowRight />
                </ElIcon>
              </span>
            </template>
          </div>
        </div>

        <!-- 对话内容 -->
        <div
          v-for="turn in turns"
          :key="turn.id"
          class="chat-turn"
        >
          <template
            v-for="message in turn.messages"
            :key="message.id"
          >
            <div
              v-if="message.role === 'user'"
              class="msg-row msg-row--user"
            >
              <div class="bubble">{{ message.text }}</div>
            </div>
            <div
              v-else
              class="msg-row"
            >
              <span
                class="msg-avatar"
                aria-hidden="true"
              >
                GEO
              </span>
              <div class="msg-body">
                <ResearchCard
                  v-if="message.kind === 'profile'"
                  :show-actions="
                    !turn.project && turn.editableProfileId === message.id
                  "
                  :profile="message.data"
                  :busy="loading"
                  @edit="editVisible = true"
                  @confirm="openConfig(turn)"
                />
                <MonitorPlanCard
                  v-else-if="message.kind === 'plan'"
                  :config="message.data"
                  :executed="!!message.executed"
                />
                <MonitorRoundCard
                  v-else-if="message.kind === 'round'"
                  :round="message.data"
                  :index="message.index"
                  @create-strategy="openStrategy(turn, message.data, $event)"
                />
                <div
                  v-else
                  class="bubble"
                >
                  {{ message.text }}
                </div>
                <div
                  v-if="message.kind === 'plan' && !message.executed"
                  class="plan-action-row"
                >
                  <ElButton
                    type="primary"
                    :loading="loading"
                    @click="startMonitoring(turn, message.data, message)"
                  >
                    开始诊断
                  </ElButton>
                </div>
              </div>
            </div>
          </template>

          <!-- 对话底部, 包含重试按钮和项目详情按钮 -->
          <AgentThinking
            v-if="turn.pending"
            :text="turn.pending"
            :emphasis="!turn.profile"
          />

          <div
            v-if="turn.retry && !turn.pending"
            class="turn-foot"
          >
            <ElButton @click="turn.retry()">重试</ElButton>
          </div>
          <div
            v-if="turn.project && turn.project.rounds.at(-1)?.status !== 'done'"
            class="turn-foot turn-foot--actions"
          >
            <p
              class="turn-hint"
              role="status"
            >
              {{
                turn.project.rounds.at(-1)?.pending
                  ? `本轮监测待开始，计划于 ${turn.project.rounds.at(-1).time} 开始。`
                  : "本轮监测正在进行中，完成后自动展示监测结果。"
              }}
            </p>
            <div class="turn-action-row">
              <ElButton
                type="primary"
                @click="
                  router.push({
                    path: '/projects',
                    query: { project: turn.project.id },
                  })
                "
              >
                查看项目详情
              </ElButton>
            </div>
          </div>
          <div
            v-else-if="turn.project"
            class="turn-foot turn-foot--actions"
          >
            <div class="turn-foot-copy">
              <p class="turn-hint">本轮监测已完成</p>
              <p class="turn-points">
                继续下一轮监测预计消耗
                <strong>{{ turn.project.rounds.at(-1).points }}</strong> 积分
              </p>
            </div>
            <div class="turn-action-row">
              <ElButton
                :disabled="loading"
                @click="optimizeLatest(turn)"
              >
                为全部问题平台创建
              </ElButton>
              <ElButton
                type="primary"
                plain
                :disabled="loading"
                @click="startMonitoring(turn, turn.project.monitor)"
              >
                继续下一轮监测
              </ElButton>
              <ElButton
                type="primary"
                @click="router.push('/projects')"
              >
                查看项目记录
              </ElButton>
            </div>
          </div>
        </div>
      </div>

      <!-- 监控配置表单 -->
      <form
        v-if="!activeTurn || (loading && !activeTurn.profile)"
        class="composer"
        @submit.prevent="submitProduct"
      >
        <div class="composer-tips">
          <button
            v-for="name in sampleProducts"
            :key="name"
            type="button"
            class="sample-tip"
            :disabled="loading"
            @click="draftProduct = name"
          >
            试试：{{ name }}
          </button>
        </div>
        <div class="composer-label-row">
          <label for="brand-product">
            产品/品牌<span class="required-tag">必填</span>
          </label>
          <span class="composer-hint">按 Enter 分析品牌资料</span>
        </div>
        <div class="composer-controls">
          <ElInput
            id="brand-product"
            v-model="draftProduct"
            :disabled="loading"
            placeholder="例如：新熙科技"
            maxlength="120"
          >
            <template #prefix>
              <ElIcon>
                <Search />
              </ElIcon>
            </template>
          </ElInput>
          <ElButton
            native-type="submit"
            type="primary"
            :loading="loading"
            :disabled="!draftProduct.trim()"
          >
            <ElIcon v-if="!loading">
              <Search />
            </ElIcon>
            <span>{{ loading ? "执行中" : "分析品牌资料" }}</span>
          </ElButton>
        </div>
        <p class="composer-note">
          AI 将自动整理品牌简介、产品调研、行业竞品与搜索词，内容仅作演示
        </p>
      </form>
    </div>

    <BrandEditDialog
      :busy="loading"
      v-model:visible="editVisible"
      :profile="activeTurn?.profile || {}"
      :product-name="activeTurn?.profile?.productName || ''"
      @submit="saveProfile"
    />
    <MonitorConfigDialog
      :busy="loading"
      v-model:visible="configVisible"
      :brand-name="activeTurn?.profile?.brandName"
      :product-name="activeTurn?.profile?.productName"
      :options="options"
      @confirm="confirmMonitor"
    />
  </section>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  toRefs,
} from "vue";
import { useRouter } from "vue-router";
import { ElButton, ElIcon, ElInput } from "element-plus";
import {
  ArrowRight,
  Box,
  Document,
  InfoFilled,
  Refresh,
  Search,
  Setting,
  TrendCharts,
} from "@element-plus/icons-vue";
import {
  analyzeBrand,
  saveBrandProfile,
  getBrandMonitorOptions,
  previewBrandMonitorPlan,
  startBrandMonitorRound,
  getBrandMonitorProject,
} from "../../apis/brand.js";
import { currentUser } from "../../stores/modules/account.js";
import {
  clearResearchDraft,
  readResearchDraft,
  saveResearchDraft,
} from "../../utils/researchDraft.js";
import ResearchCard from "./components/ResearchCard.vue";
import BrandEditDialog from "./components/BrandEditDialog.vue";
import MonitorConfigDialog from "./components/MonitorConfigDialog.vue";
import MonitorPlanCard from "./components/MonitorPlanCard.vue";
import MonitorRoundCard from "./components/MonitorRoundCard.vue";
import ResearchSteps from "./components/ResearchSteps.vue";
import AgentThinking from "./components/AgentThinking.vue";

// 引导步骤
const guideSteps = [
  { icon: Box, title: "输入产品/品牌", desc: "如：新熙科技" },
  {
    icon: Document,
    title: "确认产品/品牌资料",
    desc: "品牌、产品、竞品、搜索词",
  },
  { icon: Setting, title: "监测配置", desc: "设置问题与监测周期" },
  {
    icon: TrendCharts,
    title: "查看诊断结果",
    desc: "查看提及率、顺位和引用来源",
  },
];

// 示例产品
const sampleProducts = ["小米手环 9", "华为手环 10", "新熙科技"];

const chatLog = ref(null); // 对话日志元素

// 页面状态
const state = reactive({
  draftProduct: "", // 产品/品牌
  turns: [], // 会话列表
  loading: false, // 加载状态
  editVisible: false, // 编辑品牌资料弹窗是否可见
  configVisible: false, // 监控配置弹窗是否可见
  options: null, // 监控配置选项
});
const { draftProduct, turns, loading, editVisible, configVisible, options } =
  toRefs(state);
const activeTurn = computed(() => turns.value[0]); // 当前会话

// 四步进度
const currentStep = computed(() => {
  const turn = activeTurn.value;
  if (!turn) return 0;
  if (turn.project?.rounds?.length) return 3;
  if (
    configVisible.value ||
    turn.messages.some((item) => item.kind === "plan")
  ) {
    return 2;
  }
  if (turn.profile) return 1;
  return 0;
});
const router = useRouter();
let disposed = false;
let refreshTimer;

// 保存草稿
const saveDraft = () => {
  if (!draftProduct.value && !turns.value.length) return;
  saveResearchDraft({
    draftProduct: draftProduct.value,
    turns: turns.value,
  });
};

// 恢复草稿
const restoreDraft = () => {
  const draft = readResearchDraft();
  if (!draft) return;
  draftProduct.value =
    typeof draft.draftProduct === "string" ? draft.draftProduct : "";
  // 仅恢复已拿到资料的会话
  turns.value = (draft.turns || [])
    .filter((turn) => turn?.profile && Array.isArray(turn.messages))
    .map((turn) => ({
      ...turn,
      pending: "",
      retry: null,
    }));
};

const restartResearch = () => {
  if (loading.value) return;
  clearTimeout(refreshTimer);
  clearResearchDraft();
  turns.value = [];
  draftProduct.value = "";
  options.value = null;
  editVisible.value = false;
  configVisible.value = false;
};

const scrollToBottom = () => {
  nextTick(() => {
    if (chatLog.value) chatLog.value.scrollTop = chatLog.value.scrollHeight;
  });
};

const message = (title, text, extra = {}) => {
  return {
    id: crypto.randomUUID(),
    time: new Date().toLocaleString("zh-CN"),
    role: "assistant",
    title,
    text,
    ...extra,
  };
};

const responseData = (response) => {
  if (response?.code !== 200 || response.data == null) {
    throw new Error(response?.message || "未取得业务数据，请重试。");
  }
  return response.data;
};

const exchange = (turn, text, pending, request, apply) => {
  if (loading.value || disposed) return;
  if (text) turn.messages.push(message("用户操作", text, { role: "user" }));
  loading.value = true;
  turn.pending = pending;
  turn.retry = null;
  scrollToBottom();
  return Promise.resolve()
    .then(request)
    .then(responseData)
    .then((data) => {
      if (!disposed) apply(data);
    })
    .catch((error) => {
      if (disposed) return;
      turn.messages.push(message("操作未完成", error.message || "请重试。"));
      turn.retry = () => exchange(turn, "", pending, request, apply);
    })
    .finally(() => {
      loading.value = false;
      turn.pending = "";
      scrollToBottom();
    });
};

const submitProduct = () => {
  const productName = draftProduct.value.trim();
  if (!productName || productName.length > 120 || loading.value) return;
  const turn = reactive({
    id: crypto.randomUUID(),
    project: null,
    profile: null,
    messages: [],
    editableProfileId: null,
  });
  turns.value = [turn];
  saveDraft();
  exchange(
    turn,
    productName,
    "正在分析品牌资料…",
    () => analyzeBrand({ productName }),
    (profile) => showProfile(turn, profile),
  );
};

const showProfile = (turn, profile) => {
  const entry = message("品牌资料", profile.brandIntroduction, {
    kind: "profile",
    data: profile,
  });
  turn.profile = profile;
  turn.messages.push(entry);
  turn.editableProfileId = entry.id;
  saveDraft();
};

const saveProfile = (profile) => {
  const turn = activeTurn.value;
  exchange(
    turn,
    "保存修改后的品牌资料",
    "正在保存品牌资料…",
    () => saveBrandProfile({ ...turn.profile, ...profile }),
    (data) => showProfile(turn, data),
  );
};

const openConfig = (turn) => {
  exchange(
    turn,
    "",
    "正在获取监测配置…",
    () =>
      getBrandMonitorOptions({
        productName: turn.profile.productName,
        brandName: turn.profile.brandName,
      }),
    (data) => {
      options.value = data;
      configVisible.value = true;
    },
  );
};

const confirmMonitor = (config) => {
  const turn = activeTurn.value;
  exchange(
    turn,
    "确认产品/品牌资料，配置监测",
    "正在生成监测计划…",
    () => previewBrandMonitorPlan(config),
    (plan) => {
      turn.editableProfileId = null;
      turn.messages.push(
        message("本轮监测项目计划", plan.questions[0]?.text || "", {
          kind: "plan",
          data: plan,
        }),
      );
      saveDraft();
    },
  );
};

const startMonitoring = (turn, config, planMessage) => {
  const roundId = crypto.randomUUID();
  const text = planMessage ? "开始诊断" : "继续下一轮监测";
  exchange(
    turn,
    text,
    "正在启动监测…",
    () =>
      startBrandMonitorRound({
        userId: currentUser.value.id,
        projectId: turn.id,
        roundId,
        config,
        brand: turn.profile,
        events: turn.messages.map(({ id, title, text, role, time }) => ({
          id,
          title,
          text,
          role,
          time,
        })),
      }),
    (project) => {
      turn.project = project;
      if (planMessage) planMessage.executed = true;
      const round = project.rounds.at(-1);
      // 保持响应式，轮询时直接更新 entry.data
      const entry = reactive(
        message("监测结果", round.question, {
          kind: "round",
          data: round,
          index: project.rounds.length,
        }),
      );
      turn.messages.push(entry);
      clearResearchDraft();
      if (!round.pending) scheduleRefresh(turn, entry);
    },
  );
};

const scheduleRefresh = (turn, entry) => {
  refreshTimer = setTimeout(() => {
    exchange(
      turn,
      "",
      "",
      () =>
        getBrandMonitorProject({
          userId: currentUser.value.id,
          projectId: turn.id,
        }),
      (project) => {
        turn.project = project;
        entry.data = project.rounds.find((round) => round.id === entry.data.id);
        if (entry.data.status === "monitoring") scheduleRefresh(turn, entry);
      },
    );
  }, 1500);
};

/**
 * 为全部问题平台创建一份综合优化计划。
 * 不带具体 platform，优化计划页会以整轮结果生成覆盖全部平台的计划。
 * @param {Object} turn 当前对话轮次。
 * @returns {void}
 */
const optimizeLatest = (turn) => {
  const round = turn.project.rounds.at(-1);
  if (!round?.results?.length) return;
  router.push({
    path: "/optimization",
    query: {
      project: turn.project.id,
      round: round.id,
      scope: "all",
    },
  });
};

const openStrategy = (turn, round, result) => {
  router.push({
    path: "/optimization",
    query: {
      project: turn.project.id,
      round: round.id,
      platform: result.platform,
    },
  });
};

onMounted(restoreDraft);
onBeforeUnmount(() => {
  disposed = true;
  clearTimeout(refreshTimer);
});
</script>

<style scoped>
.brand-page {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.page-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-heading-copy p {
  margin: 6px 0 16px;
  color: #8a94a6;
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.restart-btn {
  flex: 0 0 auto;
  height: 32px;
  margin-top: 2px;
  padding: 0 14px;
  border-color: #e3e9f2;
  border-radius: 8px;
  background: #fff;
  color: #4b5563;
  font-size: var(--geo-font-size-base);
  box-shadow: 0 1px 2px rgb(15 35 95 / 4%);
}

.restart-btn:hover {
  border-color: #c9d8ff;
  background: #f7f9ff;
  color: #2f6bff;
}

.restart-btn .el-icon {
  font-size: var(--geo-font-size-base);
}

.chat-panel {
  display: flex;
  flex-direction: column;
  height: clamp(420px, calc(100dvh - 195px), 820px);
  overflow: clip;
  border: 1px solid #e8edf5;
  border-radius: 16px;
  background: #fff;
  box-shadow:
    0 8px 28px rgb(23 43 99 / 6%),
    0 1px 3px rgb(23 43 99 / 4%);
}

.chat-heading {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 24px;
  border-bottom: 1px solid #f0f3f8;
}

.chat-heading-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.chat-heading-title strong {
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.chat-log {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 24px 10px;
  overflow-wrap: anywhere;
  line-height: 1.65;
}

.chat-turn {
  padding-top: 16px;
  margin-top: 16px;
  border-top: 1px solid #f1f4f9;
}

.chat-turn:first-of-type {
  padding-top: 0;
  margin-top: 0;
  border-top: 0;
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
  place-items: center;
  width: 36px;
  height: 36px;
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
  box-sizing: border-box;
  width: 100%;
  overflow-wrap: anywhere;
  padding: 11px 15px;
  border-radius: 10px;
  background: #f5f7fa;
  color: #374151;
  font-size: var(--geo-font-size-base);
  white-space: pre-line;
}

.plan-action-row {
  display: flex;
  justify-content: flex-end;
}

.msg-row--user .bubble {
  width: fit-content;
  max-width: 100%;
  text-align: right;
  background: #eaf1ff;
  color: #1e3a8a;
}

.guide-panel {
  margin: 18px 0 10px 46px;
  padding: 16px 18px;
  border: 1px solid #e3ebff;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8faff, #f2f6ff);
}

.guide-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  color: #2f6bff;
}

.guide-head .el-icon {
  flex: 0 0 auto;
  font-size: var(--geo-font-size-base);
}

.guide-head strong {
  color: #1e3a8a;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.guide-steps {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
}

.guide-step {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.guide-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid #dbe6ff;
  border-radius: 9px;
  background: #fff;
  box-shadow: 0 2px 6px rgb(47 107 255 / 8%);
  color: #2f6bff;
}

.guide-icon .el-icon {
  font-size: var(--geo-font-size-base);
}

.guide-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.guide-copy strong {
  color: #334155;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  white-space: nowrap;
}

.guide-copy small {
  overflow: hidden;
  color: #98a2b3;
  font-size: var(--geo-font-size-base);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.guide-arrow {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  color: #b6c2d9;
}

.guide-arrow .el-icon {
  font-size: var(--geo-font-size-base);
}

/* 卡片撑满消息区域 */
.msg-body :deep(.research-card),
.msg-body :deep(.plan-card),
.msg-body :deep(.round-card),
.msg-body :deep(.competitor-card) {
  box-sizing: border-box;
}

.turn-foot {
  margin: 8px 0 0 46px;
}

.turn-foot--actions {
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

.turn-foot-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.turn-hint {
  margin: 0;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.turn-points {
  margin: 0;
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.turn-points strong {
  color: #2f6bff;
  font-size: var(--geo-font-size-base);
}

.turn-action-row {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.composer {
  flex: 0 0 auto;
  padding: 14px 24px 16px;
  border-top: 1px solid #f0f3f8;
}

.composer-tips {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 12px;
}

.sample-tip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0;
  border: 0;
  background: none;
  color: #98a2b3;
  font: inherit;
  font-size: var(--geo-font-size-base);
  cursor: pointer;
  transition: color 0.2s;
}

.sample-tip:hover {
  color: #2f6bff;
}

.composer-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.composer-label-row label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #374151;
  font-size: var(--geo-font-size-base);
  font-weight: 500;
}

.required-tag {
  padding: 1px 6px;
  border-radius: 4px;
  background: #fff1f0;
  color: #ff4d4f;
  font-size: var(--geo-font-size-base);
  font-weight: 400;
  line-height: 1.5;
}

.composer-hint {
  color: #a0aab8;
  font-size: var(--geo-font-size-base);
}

.composer-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.composer-controls .el-input {
  flex: 1 1 200px;
  min-width: 0;
}

.composer-controls :deep(.el-input__wrapper) {
  height: 42px;
  padding: 0 14px;
  border-radius: 9px;
  background: #fff;
  box-shadow: 0 0 0 1px #dbe2ee inset;
}

.composer-controls :deep(.el-input__wrapper.is-focus) {
  box-shadow:
    0 0 0 1px #2f6bff inset,
    0 0 0 3px rgb(47 107 255 / 10%);
}

.composer-controls :deep(.el-input__inner) {
  color: #1f2937;
  font-size: var(--geo-font-size-base);
}

.composer-controls :deep(.el-input__prefix) {
  color: #a0aab8;
  font-size: var(--geo-font-size-base);
}

.composer-controls .el-button {
  flex: 0 0 auto;
  height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: 9px;
  background: linear-gradient(135deg, #3f7bff, #2f63f2);
  box-shadow: 0 6px 14px rgb(47 107 255 / 24%);
  font-size: var(--geo-font-size-base);
  font-weight: 500;
}

.composer-controls .el-button:not(.is-disabled):hover {
  background: linear-gradient(135deg, #4d86ff, #3a6ffa);
}

.composer-controls .el-button.is-disabled {
  background: #b9ccff;
  box-shadow: none;
}

.composer-controls .el-button .el-icon {
  font-size: var(--geo-font-size-base);
}

.composer-note {
  margin: 10px 0 0;
  color: #a0aab8;
  font-size: var(--geo-font-size-base);
  line-height: 1.5;
}
</style>
