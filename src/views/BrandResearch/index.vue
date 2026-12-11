<template>
  <section class="brand-page">
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>新建品牌项目</h1>
        <p>输入产品名称，确认品牌资料，配置监测并在对话中完成后续分析。</p>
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

    <div class="chat-panel">
      <div class="chat-heading">
        <div class="chat-heading-title">
          <strong>品牌分析助手</strong>
          <span class="chat-heading-sub">GEO 调研 · 监测 · 优化一体化</span>
        </div>
        <span class="demo-badge">
          <ElIcon>
            <Lightning />
          </ElIcon>
          演示数据
        </span>
      </div>
      <ResearchSteps :active="currentStep" />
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
            >GEO</span
          >
          <div class="msg-body">
            <div class="bubble">
              你好！请输入要调研的产品名称，我会整理品牌简介、产品调研信息、行业及竞品信息和相关搜索词。
            </div>
          </div>
        </div>

        <div
          v-if="!turns.length"
          class="guide-panel"
        >
          <div class="guide-head">
            <ElIcon>
              <InfoFilled />
            </ElIcon>
            <strong>四步完成品牌 GEO 监测</strong>
            <span>全程在对话中完成，无需切换页面</span>
          </div>
          <div class="guide-steps">
            <div class="guide-step">
              <span class="guide-icon">
                <ElIcon>
                  <Box />
                </ElIcon>
              </span>
              <span class="guide-copy">
                <strong>输入产品名称</strong>
                <small>如：小米手环 9</small>
              </span>
            </div>
            <span
              class="guide-arrow"
              aria-hidden="true"
            >
              <ElIcon>
                <ArrowRight />
              </ElIcon>
            </span>
            <div class="guide-step">
              <span class="guide-icon">
                <ElIcon>
                  <Document />
                </ElIcon>
              </span>
              <span class="guide-copy">
                <strong>确认品牌资料</strong>
                <small>品牌、产品、竞品、搜索词</small>
              </span>
            </div>
            <span
              class="guide-arrow"
              aria-hidden="true"
            >
              <ElIcon>
                <ArrowRight />
              </ElIcon>
            </span>
            <div class="guide-step">
              <span class="guide-icon">
                <ElIcon>
                  <Setting />
                </ElIcon>
              </span>
              <span class="guide-copy">
                <strong>监测配置</strong>
                <small>设置问题与监测周期</small>
              </span>
            </div>
            <span
              class="guide-arrow"
              aria-hidden="true"
            >
              <ElIcon>
                <ArrowRight />
              </ElIcon>
            </span>
            <div class="guide-step">
              <span class="guide-icon">
                <ElIcon>
                  <TrendCharts />
                </ElIcon>
              </span>
              <span class="guide-copy">
                <strong>查看基线诊断</strong>
                <small>获得 AI 优化建议</small>
              </span>
            </div>
          </div>
        </div>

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
                >GEO</span
              >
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
                  :points="message.data.points"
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
                    :disabled="loading"
                    @click="startMonitoring(turn, message.data, message)"
                  >
                    确认监测配置并执行
                  </ElButton>
                </div>
              </div>
            </div>
          </template>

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
                  ? "本轮监测待开始，到开始时间后自动执行并展示结果。"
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
                >创建优化计划</ElButton
              >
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
                >查看项目记录</ElButton
              >
            </div>
          </div>
        </div>
      </div>

      <form
        v-if="!turns.length"
        class="composer"
        @submit.prevent="submitProduct"
      >
        <div class="composer-tips">
          <button
            v-for="name in ['小米手环 9', '华为手环 10']"
            :key="name"
            type="button"
            class="sample-tip"
            @click="draftProduct = name"
          >
            试试：{{ name }}
          </button>
        </div>
        <div class="composer-label-row">
          <label for="brand-product"
            >产品名称<span class="required-tag">必选</span></label
          >
          <span class="composer-hint">按 Enter 快速开始调研</span>
        </div>
        <div class="composer-controls">
          <ElInput
            id="brand-product"
            v-model="draftProduct"
            placeholder="例如：小米手环 9"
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
            :disabled="!draftProduct.trim() || loading"
          >
            <ElIcon>
              <Search />
            </ElIcon>
            <span>{{ loading ? "执行中" : "开始调研" }}</span>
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
  Lightning,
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

const chatLog = ref(null);
// 页面状态
const state = reactive({
  draftProduct: "",
  turns: [],
  loading: false,
  editVisible: false,
  configVisible: false,
  options: null,
});
const { draftProduct, turns, loading, editVisible, configVisible, options } =
  toRefs(state);
const activeTurn = computed(() => turns.value[0]);
// 四步进度
const currentStep = computed(() => {
  const turn = activeTurn.value;
  if (!turn) return 0;
  if (turn.project?.rounds?.length) return 3;
  if (turn.messages.some((item) => item.kind === "plan")) return 2;
  if (turn.profile) return 1;
  return 0;
});
const router = useRouter();
const BRAND_RESEARCH_DELAY = 3000;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let disposed = false;
let refreshTimer;

const saveDraft = () => {
  if (!draftProduct.value && !turns.value.length) return;
  saveResearchDraft({
    draftProduct: draftProduct.value,
    turns: turns.value,
  });
};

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

onMounted(restoreDraft);
onBeforeUnmount(() => {
  disposed = true;
  clearTimeout(refreshTimer);
});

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
  if (!productName || loading.value) return;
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
    "正在全面进行品牌信息的调研中...",
    async () => {
      const [profile] = await Promise.all([
        analyzeBrand({ productName }),
        delay(BRAND_RESEARCH_DELAY),
      ]);
      return profile;
    },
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
    "确认品牌资料，配置监测",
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
  const text = planMessage ? "确认监测配置并执行" : "继续下一轮监测";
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

const optimizeLatest = (turn) => {
  const round = turn.project.rounds.at(-1);
  const result =
    round.results.find((item) => !item.mentioned) || round.results[0];
  if (result) openStrategy(turn, round, result);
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

.restart-btn :deep(.el-button__text) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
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

.chat-heading,
.composer {
  flex: 0 0 auto;
  padding: 15px 24px;
}

.chat-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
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

.chat-heading-sub {
  color: #98a2b3;
  font-size: var(--geo-font-size-base);
}

.demo-badge {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border: 1px solid #ffe0a3;
  border-radius: 999px;
  background: #fff8e8;
  color: #d48806;
  font-size: var(--geo-font-size-base);
  line-height: 1.5;
  white-space: nowrap;
}

.demo-badge .el-icon {
  font-size: var(--geo-font-size-base);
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

.guide-head span {
  color: #8a94a6;
  font-size: var(--geo-font-size-base);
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

.turn-points .el-button {
  height: auto;
  padding: 0;
  vertical-align: baseline;
}

.turn-action-row {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.composer {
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

.composer-controls .el-button :deep(.el-button__text) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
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
