<template>
  <section class="brand-page">
    <!-- 页面标题 -->
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>AI 推荐诊断</h1>
      </div>
      <ElButton
        v-if="turns.length"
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

    <!-- AI 推荐诊断首屏 -->
    <div
      v-if="!turns.length"
      class="landing"
    >
      <div class="landing-steps">
        <ResearchSteps :active="currentStep" />
      </div>
      <div class="landing-main">
        <span
          class="landing-badge"
          aria-hidden="true"
        >
          GEO
        </span>
        <h2 class="landing-title">你想诊断哪个产品或品牌？</h2>
        <p class="landing-sub">
          告诉我产品，我来帮你梳理卖点、客群与竞品，再模拟消费者提问，看看 AI
          会不会推荐你。
        </p>
        <form
          class="landing-form"
          @submit.prevent="submitProduct"
        >
          <ElInput
            v-model="draftProduct"
            class="landing-input"
            :disabled="loading"
            aria-label="输入产品/品牌"
            placeholder="例如：新熙科技"
            maxlength="120"
          />
          <ElButton
            native-type="submit"
            type="primary"
            :loading="loading"
            :disabled="!draftProduct.trim()"
          >
            <span>{{ loading ? "执行中" : "分析品牌资料" }}</span>
            <ElIcon v-if="!loading">
              <ArrowRight />
            </ElIcon>
          </ElButton>
        </form>
        <div class="landing-samples">
          <button
            v-for="name in sampleProducts"
            :key="name"
            type="button"
            class="landing-sample"
            :disabled="loading"
            @click="draftProduct = name"
          >
            {{ name }}
          </button>
        </div>
      </div>
    </div>

    <!-- 对话面板 -->
    <div
      v-else
      class="chat-panel"
    >
      <div class="chat-heading">
        <div class="chat-progress">
          <ResearchSteps
            :active="currentStep"
            compact
          />
        </div>
      </div>
      <div
        ref="chatLog"
        class="chat-log"
        role="log"
        aria-label="品牌分析对话"
      >
        <div class="msg-row msg-row--welcome">
          <span
            class="msg-avatar"
            aria-hidden="true"
          >
            GEO
          </span>
          <div class="msg-body">
            <div class="bubble">
              你好，我是新熙GEO品牌分析助手。告诉我你想诊断的产品或品牌，我来帮你梳理卖点、客群与竞争对手，再模拟消费者提问，看看
              AI 会不会推荐你。
            </div>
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
              :data-message="message.id"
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
                <!-- 监测计划卡片 -->
                <MonitorPlanCard
                  v-else-if="message.kind === 'plan'"
                  :config="message.data"
                  :executed="!!message.executed || !!turn.project"
                />
                <!-- 监测轮次卡片 -->
                <MonitorRoundCard
                  v-else-if="message.kind === 'round'"
                  :round="message.data"
                  :index="message.index"
                  @create-strategy="openStrategy(turn)"
                />
                <div
                  v-else
                  class="bubble"
                >
                  {{ message.text }}
                </div>
                <div
                  v-if="
                    message.kind === 'plan' &&
                    !message.executed &&
                    !turn.project
                  "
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
            v-if="
              turn.project && turn.project.rounds.at(-1)?.status !== 'completed'
            "
            class="turn-foot turn-foot--actions"
          >
            <p
              class="turn-hint"
              role="status"
            >
              {{
                turn.project.rounds.at(-1)?.status === "pending"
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
                type="primary"
                plain
                :disabled="loading"
                @click="startMonitoring(turn, turn.project.monitor)"
              >
                继续下一轮监测
              </ElButton>
              <ElButton
                type="primary"
                @click="
                  router.push({
                    path: '/projects',
                    query: { project: turn.project.id },
                  })
                "
              >
                查看完整诊断报告
              </ElButton>
            </div>
          </div>
        </div>
      </div>

      <!-- 监控配置表单 -->
      <form
        v-if="!loading && !activeTurn?.profile"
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
      :industry="activeTurn?.profile?.industry"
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
import { ArrowRight, Refresh, Search } from "@element-plus/icons-vue";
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

// 示例产品
const sampleProducts = ["广汽传祺", "小米手环 9", "华为手环 10", "新熙科技"];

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

const exchange = (turn, text, pending, request, apply) => {
  if (loading.value || disposed) return;
  if (text) turn.messages.push(message("用户操作", text, { role: "user" }));
  loading.value = true;
  turn.pending = pending;
  turn.retry = null;
  scrollToBottom();
  return Promise.resolve()
    .then(request)
    .then((response) => {
      if (!disposed && response.code === 200) apply(response.data);
    })
    .catch((error) => {
      if (disposed) return;
      turn.messages.push(message("操作未完成", error.message || "请重试。"));
      turn.retry = () => exchange(turn, "", pending, request, apply);
    })
    .finally(() => {
      loading.value = false;
      turn.pending = "";
      nextTick(() => {
        const latest = turn.messages.at(-1);
        const card = chatLog.value?.querySelector(
          `[data-message="${latest.id}"]`,
        );
        card?.scrollIntoView({ block: "start" });
      });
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
        industry: turn.profile.industry,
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
        message("本轮监测项目计划", plan.question, {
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
      if (round.status !== "pending") scheduleRefresh(turn, entry);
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
        const latest = project.rounds.find(
          (round) => round.id === entry.data?.id,
        );
        if (latest) entry.data = latest;
        if (entry.data?.status === "running") scheduleRefresh(turn, entry);
      },
    );
  }, 1500);
};

const openStrategy = (turn) => {
  router.push({
    path: "/optimization",
    query: { project: turn.project.id },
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
  gap: 16px;
  width: 100%;
  box-sizing: border-box;
  height: calc(100vh - 88px - var(--geo-page-margin) - var(--geo-page-margin));
  height: calc(100dvh - 88px - var(--geo-page-margin) - var(--geo-page-margin));
}

.page-heading {
  display: flex;
  flex: 0 0 auto;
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
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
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
  justify-content: center;
  padding: 12px 24px 10px;
  border-bottom: 1px solid #f0f3f8;
  background: #fff;
}

.chat-progress {
  width: min(760px, 100%);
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

.msg-row--welcome {
  margin: 0 0 14px;
}

.msg-row--welcome .msg-avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  box-shadow: 0 3px 8px rgb(47 107 255 / 20%);
  font-size: 11px;
}

.msg-row--welcome .bubble {
  padding: 2px 0 0;
  background: transparent;
  color: #667085;
  font-size: 14px;
  line-height: 1.7;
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

.landing {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 0;
  overflow-y: auto;
  padding: 44px 24px 36px;
  border: 1px solid #e8edf5;
  border-radius: 16px;
  background:
    radial-gradient(720px 320px at 50% -60px, #e9f1ff 0%, transparent 72%),
    linear-gradient(180deg, #f8faff 0%, #f5f7fb 100%);
  box-shadow:
    0 8px 28px rgb(23 43 99 / 6%),
    0 1px 3px rgb(23 43 99 / 4%);
}

.landing-steps {
  flex: 0 0 auto;
  width: min(680px, 100%);
  margin: 0 auto;
}

.landing-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(760px, 100%);
  margin: auto;
  padding: 28px 0 12px;
  text-align: center;
}

.landing-badge {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 16px;
  background: linear-gradient(145deg, #66a0ff, #2f6bff 58%, #2457e8);
  box-shadow:
    0 12px 26px rgb(47 107 255 / 30%),
    0 0 0 10px rgb(47 107 255 / 6%);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.5px;
  user-select: none;
}

.landing-title {
  margin: 26px 0 0;
  color: #1d2129;
  font-size: 30px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.landing-sub {
  max-width: 620px;
  margin: 12px 0 0;
  color: #6b7685;
  font-size: 14px;
  line-height: 1.7;
}

.landing-form {
  display: flex;
  align-items: center;
  width: min(720px, 100%);
  margin-top: 30px;
  padding: 6px;
  border: 1px solid #e6ebf3;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 30px rgb(23 43 99 / 8%);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.landing-form:focus-within {
  border-color: #b9cffd;
  box-shadow: 0 12px 32px rgb(47 107 255 / 14%);
}

.landing-form :deep(.el-input) {
  flex: 1 1 auto;
  min-width: 0;
}

.landing-form :deep(.el-input__wrapper) {
  height: 48px;
  padding: 0 16px;
  border-radius: 11px;
  background: transparent;
  box-shadow: none;
}

.landing-form :deep(.el-input__wrapper:hover),
.landing-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: none;
}

.landing-form :deep(.el-input__inner) {
  color: #1f2937;
  font-size: 15px;
}

.landing-form :deep(.el-input__inner::placeholder) {
  color: #9aa5b5;
}

.landing-form .el-button {
  flex: 0 0 auto;
  height: 48px;
  padding: 0 24px;
  margin-left: 6px;
  border: 0;
  border-radius: 11px;
  background: linear-gradient(135deg, #4c8dff, #2f6bff);
  box-shadow: 0 8px 18px rgb(47 107 255 / 26%);
  font-size: 15px;
  font-weight: 600;
  transition:
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.landing-form .el-button:not(.is-disabled):hover,
.landing-form .el-button:not(.is-disabled):focus-visible {
  background: linear-gradient(135deg, #5a96ff, #3a74ff);
  box-shadow: 0 10px 22px rgb(47 107 255 / 32%);
}

.landing-form .el-button.is-disabled {
  background: #b9ccff;
  box-shadow: none;
}

.landing-form :deep(.el-button .el-icon) {
  margin-left: 6px;
  font-size: 15px;
}

.landing-samples {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

.landing-sample {
  height: 36px;
  padding: 0 18px;
  border: 1px solid #e6ebf3;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 2px rgb(15 35 95 / 4%);
  color: #344054;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease,
    background 0.2s ease,
    transform 0.2s ease;
}

.landing-sample:hover {
  border-color: #b9cffd;
  background: #f5f9ff;
  color: #2f6bff;
  transform: translateY(-1px);
}

.landing-sample:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

@media (max-width: 640px) {
  .landing {
    padding: 28px 16px 24px;
  }

  .landing-title {
    font-size: 24px;
  }

  .landing-form {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    padding: 8px;
  }

  .landing-form .el-button {
    width: 100%;
    margin-left: 0;
  }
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
  flex: 1 1 390px;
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
  max-width: 100%;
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
