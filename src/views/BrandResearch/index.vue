<template>
  <section class="brand-page">
    <!-- 页面头部 -->
    <header
      class="page-heading"
      :class="{ 'page-heading--with-steps': turns.length }"
    >
      <div class="page-heading-copy">
        <h1>{{ insight ? "用户意图洞察" : "AI 可见性诊断" }}</h1>
      </div>
      <div
        v-if="turns.length"
        class="page-heading-steps"
      >
        <ResearchSteps
          :insight="insight"
          :active="currentStep"
          compact
        />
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

    <!-- 搜索洞察首屏 -->
    <div
      v-if="!turns.length"
      class="landing"
    >
      <div class="landing-steps">
        <ResearchSteps
          :insight="insight"
          :active="currentStep"
        />
      </div>
      <div class="landing-main">
        <span
          class="landing-badge"
          aria-hidden="true"
        >
          GEO
        </span>
        <h2 class="landing-title">
          {{
            insight
              ? "洞察消费者需求，理解用户决策意图"
              : "诊断品牌 AI 可见性，评估竞争表现"
          }}
        </h2>
        <div class="landing-sub">
          <template v-if="insight">
            <p>
              消费者在选购产品时，都会关心什么？他们会向 AI
              提出哪些问题，又会因为什么做出选择？
            </p>
            <p>
              我们从真实的用户提问出发，深入挖掘消费者的兴趣、需求与决策关注点，让你更了解用户，也更清楚应该围绕哪些内容展开布局。
            </p>
          </template>
          <template v-else>
            <p>
              当用户向 AI
              寻求产品推荐时，你的品牌能否进入推荐名单？与竞争品牌相比，又有着怎样的表现？
            </p>
            <p>
              我们从不同 AI
              平台和用户提问场景出发，分析品牌的提及、推荐及竞品表现，让你看清品牌在
              AI 世界中的真实曝光情况。
            </p>
          </template>
        </div>
        <form
          class="landing-form"
          @submit.prevent="submitProduct"
        >
          <ElInput
            v-model="draftProduct"
            class="landing-input"
            :disabled="loading"
            aria-label="输入产品/品牌"
            placeholder="例如：传祺M8"
            maxlength="120"
          />
          <ElButton
            native-type="submit"
            type="primary"
            :loading="loading"
            :disabled="!draftProduct.trim()"
          >
            <span>{{ loading ? "执行中" : actionLabel }}</span>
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
              {{ description }}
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
                <div class="bubble">
                  {{ introduction(turn, message) }}
                </div>
                <article
                  v-if="message.kind === 'basic'"
                  class="basic-card"
                >
                  <StageHeader
                    title="基本信息"
                    :confirmed="!!turn.profile"
                  />
                  <div class="basic-list">
                    <div
                      v-for="row in basicRows(turn.basic.summary)"
                      :key="row.number"
                      class="basic-row"
                    >
                      <span class="basic-num">{{ row.number }}</span>
                      <p>
                        <template v-if="row.label">
                          <strong>{{ row.label }}：</strong>{{ row.text }}
                        </template>
                        <template v-else>{{ row.text }}</template>
                      </p>
                    </div>
                  </div>
                  <div
                    v-if="!turn.profile && !turn.pending"
                    class="basic-actions"
                  >
                    <ElButton
                      type="primary"
                      :loading="loading"
                      @click="confirmBasic(turn)"
                    >
                      确认基本信息
                    </ElButton>
                  </div>
                </article>
                <ResearchCard
                  v-else-if="message.kind === 'profile'"
                  :profile="turn.profile"
                  :busy="loading"
                  :confirmed="!!turn.task"
                  @change="updateProfile(turn, $event)"
                  @confirm="submitInsight(turn, $event)"
                />
                <QuestionCard
                  v-else-if="message.kind === 'questions'"
                  :plan="turn.plan"
                  :busy="loading"
                  :confirmed="!!turn.project"
                  @change="updateGroups(turn, $event)"
                  @confirm="openMonitorConfig(turn, $event)"
                />
              </div>
            </div>
          </template>

          <!-- 监控配置弹窗 -->
          <MonitorConfigDialog
            v-if="turn.plan && !turn.project"
            v-model="monitorConfig.visible"
            :platforms="turn.plan.platforms"
            :question-count="monitorConfig.questions.length"
            :query-date="turn.profile.queryDate"
            @confirm="startMonitoring(turn, $event)"
          />
          <AgentThinking
            v-if="turn.pending"
            :text="turn.pending"
            :emphasis="!turn.profile"
          />

          <div
            v-if="turn.task || turn.project"
            class="turn-foot"
          >
            <ElButton
              type="primary"
              plain
              @click="$router.push(reportTarget(turn))"
            >
              {{ insight ? "查看洞察报告" : diagnosisLabel(turn) }}
            </ElButton>
          </div>
          <div
            v-if="turn.retry && !turn.pending"
            class="turn-foot"
          >
            <ElButton @click="turn.retry()">重试</ElButton>
          </div>
        </div>
      </div>

      <!-- 重新输入产品 -->
      <form
        v-if="!loading && !activeTurn?.basic && !activeTurn?.plan"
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
          <span class="composer-hint">按 Enter 分析基本信息</span>
        </div>
        <div class="composer-controls">
          <ElInput
            id="brand-product"
            v-model="draftProduct"
            :disabled="loading"
            placeholder="例如：传祺M8"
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
            <span>{{ loading ? "执行中" : actionLabel }}</span>
          </ElButton>
        </div>
        <p class="composer-note">当前使用模拟数据，内容仅作演示</p>
      </form>
    </div>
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
import { ElButton, ElIcon, ElInput } from "element-plus";
import { ArrowRight, Refresh, Search } from "@element-plus/icons-vue";
import {
  analyzeBrand,
  getBrandDiagnosisInfo,
  getDiagnosisQuestions,
  startBrandDiagnosis,
  submitIntentInsight,
} from "../../apis/brand.js";
import { currentUser } from "../../stores/modules/account.js";
import {
  clearResearchDraft,
  readResearchDraft,
  saveResearchDraft,
} from "../../utils/researchDraft.js";
import MonitorConfigDialog from "./components/MonitorConfigDialog.vue";
import QuestionCard from "./components/QuestionCard.vue";
import StageHeader from "./components/StageHeader.vue";
import ResearchCard from "./components/ResearchCard.vue";

import ResearchSteps from "./components/ResearchSteps.vue";
import AgentThinking from "./components/AgentThinking.vue";

const { insight } = defineProps({
  insight: Boolean,
});
const scope = (insight ? ":intent:" : ":visibility:") + currentUser.value.id;
const actionLabel = insight ? "分析基本信息" : "生成诊断问句";
const description = insight
  ? "请输入产品或品牌名称，我们将整理相关产品信息与品牌关键词，并据此分析消费者的关注点和真实需求。"
  : "请输入产品或品牌名称，我们将结合产品特点生成相关诊断问题。确认问题后，即可选择 AI 平台和采样轮次，开始品牌可见性检测。";

// 示例产品
const sampleProducts = ["传祺M8", "小米手环 9", "华为手环 10", "新熙科技"];

const chatLog = ref(null); // 对话日志元素

// 页面状态
const state = reactive({
  draftProduct: "", // 产品/品牌
  turns: [], // 会话列表
  loading: false, // 加载状态
});
const { draftProduct, turns, loading } = toRefs(state);
const activeTurn = computed(() => turns.value[0]); // 当前会话

// 配置平台与采样
const monitorConfig = reactive({
  visible: false,
  questions: [],
});

// 打开监测配置弹窗
const openMonitorConfig = (turn, questions) => {
  if (turn.project || loading.value) return;
  turn.retry = null;
  monitorConfig.questions = questions;
  monitorConfig.visible = true;
};

// 诊断进度
const currentStep = computed(() => {
  const turn = activeTurn.value;
  if (!turn) return 0;
  if (insight) {
    if (turn.task) return 3;
    if (turn.profile) return 2;
    return turn.basic ? 1 : 0;
  }
  if (turn.project) return 3;
  if (monitorConfig.visible || turn.starting) return 2;
  return turn.plan ? 1 : 0;
});
let disposed = false;

// 保存草稿
const saveDraft = () => {
  if (!draftProduct.value && !turns.value.length) return;
  saveResearchDraft(
    {
      draftProduct: draftProduct.value,
      turns: turns.value,
    },
    scope,
  );
};

// 恢复草稿
const restoreDraft = () => {
  const draft = readResearchDraft(scope);
  if (!draft) return;
  draftProduct.value =
    typeof draft.draftProduct === "string" ? draft.draftProduct : "";
  turns.value = draft.turns
    .filter((turn) => {
      if (!Array.isArray(turn?.messages)) return false;
      if (insight) return Boolean(turn.basic?.summary);
      return (
        turn.profile && turn.basic?.productName && turn.plan?.groups?.length
      );
    })
    .map((turn) => ({
      ...turn,
      pending: "",
      retry: null,
    }));
};

// 重新开始诊断
const restartResearch = () => {
  if (loading.value) return;
  clearResearchDraft(scope);
  monitorConfig.visible = false;
  monitorConfig.questions = [];
  turns.value = [];
  draftProduct.value = "";
};

// 滚动到最底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatLog.value) chatLog.value.scrollTop = chatLog.value.scrollHeight;
  });
};

// 生成消息
const message = (title, text, extra = {}) => {
  return {
    id: createResearchId(),
    time: new Date().toLocaleString("zh-CN"),
    role: "assistant",
    title,
    text,
    ...extra,
  };
};

// 拆分基本信息
const basicRows = (summary) =>
  summary
    .split(/\n+/)
    .map((line, index) => {
      const numbered = line.match(/^\s*(\d+)[.、]\s*(.*)$/);
      const text = numbered ? numbered[2] : line;
      const labeled = text.match(/^([^：:]{1,16})[：:]\s*(.*)$/);
      return {
        number: numbered ? numbered[1] : String(index + 1).padStart(2, "0"),
        label: labeled ? labeled[1] : "",
        text: labeled ? labeled[2] : text,
      };
    })
    .filter((row) => row.text);

// 生成介绍消息
const introduction = (turn, entry) => {
  const product = turn.basic?.productName;
  switch (entry.kind) {
    case "basic":
      return turn.basic.introduction || `请核对「${product}」的基本信息。`;
    case "profile":
      return `我们已根据「${product}」的产品定位和竞争环境整理了品牌诊断信息。请核对品牌描述和关键词，确认后将据此生成用户意图洞察报告。`;
    case "questions":
      return `我们已为「${turn.profile.brandName}」分析用户需求并生成诊断问句。请先核对各类问句，再选择监测平台、采样轮次和任务周期。如需评估自然推荐率，可在「使用场景适配」中补充不含品牌或产品名的问题。`;
    default:
      return entry.text;
  }
};

// 生成交互消息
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
      if (disposed) return;
      if (response?.code !== 200 || !response.data) {
        throw new Error(response?.message || "未获取到数据，请重试。");
      }
      apply(response.data);
    })
    .catch((error) => {
      if (disposed) return;
      turn.messages.push(message("操作未完成", error.message || "请重试。"));
      turn.retry = () => exchange(turn, "", pending, request, apply);
    })
    .finally(() => {
      if (disposed) return;
      loading.value = false;
      turn.pending = "";
      turn.starting = false;
      nextTick(() => {
        if (disposed || turn.id !== activeTurn.value?.id) return;
        const latest = turn.messages.at(-1);
        if (!latest) return;
        const card = chatLog.value?.querySelector(
          `[data-message="${latest.id}"]`,
        );
        card?.scrollIntoView({ block: "start" });
      });
    });
};

const diagnosisReady = (turn) =>
  turn.project?.rounds?.at(-1)?.status === "completed";

const diagnosisLabel = (turn) =>
  diagnosisReady(turn) ? "查看可见性诊断报告" : "查看诊断任务";

const reportTarget = (turn) => {
  if (!insight && !diagnosisReady(turn)) return "/projects";
  if (insight && !turn.task.report_id) return "/intent-reports";
  return {
    name: insight ? "intentReport" : "monitorReport",
    params: {
      reportId: insight ? turn.task.report_id : turn.id,
    },
  };
};

const createResearchId = () =>
  crypto.getRandomValues(new Uint32Array(4)).join("-");

// 提交产品名称
const submitProduct = () => {
  const productName = draftProduct.value.trim();
  if (!productName || productName.length > 120 || loading.value) return;
  const turn = reactive({
    id: createResearchId(),
    project: null,
    profile: null,
    plan: null,
    messages: [],
    basic: null,
  });
  turns.value = [turn];
  saveDraft();
  if (!insight) return requestQuestions(turn, productName);
  exchange(
    turn,
    productName,
    "正在分析基本信息…",
    () => analyzeBrand({ productName }),
    (basic) => {
      if (!basic?.summary || !basic.productName) {
        throw new Error("未获取到基本信息，请重试。");
      }
      turn.basic = basic;
      turn.messages.push(message("基本信息", basic.summary, { kind: "basic" }));
      saveDraft();
    },
  );
};

// 确认基本信息
const confirmBasic = (turn) => {
  exchange(
    turn,
    "确认基本信息",
    "正在生成品牌诊断信息…",
    () => getBrandDiagnosisInfo({ productName: turn.basic.productName }),
    (profile) => {
      if (
        typeof profile?.brandName !== "string" ||
        !Array.isArray(profile.brandKeywords) ||
        !Array.isArray(profile.productKeywords) ||
        !Array.isArray(profile.industryKeywords)
      ) {
        throw new Error("品牌诊断信息不完整，请重试。");
      }
      turn.profile = profile;
      turn.messages.push(
        message("品牌诊断信息", profile.brandDescription, { kind: "profile" }),
      );
      saveDraft();
    },
  );
};

// 更新品牌诊断信息
const updateProfile = (turn, profile) => {
  if (turn.task) return;
  turn.retry = null;
  turn.profile = profile;
  saveDraft();
};

const submitInsight = (turn, profile) => {
  if (turn.task || loading.value) return;
  updateProfile(turn, profile);
  exchange(
    turn,
    "确认品牌诊断信息，生成用户意图洞察报告",
    "正在分析用户需求，生成洞察报告…",
    () =>
      submitIntentInsight({
        id: turn.id,
        userId: currentUser.value.id,
        productName: turn.basic.productName,
        profile: turn.profile,
      }),
    (task) => {
      turn.task = task;
      turn.messages.push(
        message(
          task.report_id ? "洞察报告已生成" : "洞察任务已提交",
          task.report_id
            ? `「${profile.brandName}」的用户意图洞察报告已生成，可直接查看或在洞察报告列表中再次打开。`
            : "请前往洞察报告列表查看进度。",
        ),
      );
      clearResearchDraft(scope);
    },
  );
};

// 诊断入口自动分析需求，不要求用户重复确认洞察资料。
const requestQuestions = (turn, productName) => {
  exchange(
    turn,
    productName,
    "正在分析用户需求，生成诊断问句…",
    async () => {
      const response = await getBrandDiagnosisInfo({ productName });
      if (disposed || response?.code !== 200 || !response.data) {
        return response;
      }
      turn.basic = { productName };
      turn.profile = response.data;
      return getDiagnosisQuestions({
        productName,
        profile: turn.profile,
      });
    },
    (plan) => {
      if (
        !plan.groups?.some((group) => group.questions?.length) ||
        !plan.platforms?.length
      ) {
        throw new Error("未生成有效的诊断问句，请重试。");
      }
      turn.plan = plan;
      turn.messages.push(
        message("诊断配置", "已生成诊断问句，请确认监测范围。", {
          kind: "questions",
        }),
      );
      saveDraft();
    },
  );
};

// 更新监测范围
const updateGroups = (turn, groups) => {
  if (turn.project) return;
  turn.retry = null;
  turn.plan.groups = groups;
  saveDraft();
};

// 启动诊断
const startMonitoring = (turn, config) => {
  if (turn.project || loading.value) return;
  const roundId = createResearchId();
  const questions = monitorConfig.questions;
  const profile = {
    ...turn.profile,
    queryDate: config.startDate,
  };
  const text = "确认平台和采样配置，执行诊断";
  exchange(
    turn,
    text,
    "正在启动诊断…",
    () => {
      turn.starting = true;
      const data = {
        userId: currentUser.value.id,
        projectId: turn.id,
        roundId,
        events: turn.messages.map(({ id, title, text, role, time }) => ({
          id,
          title,
          text,
          role,
          time,
        })),
      };
      return startBrandDiagnosis({
        ...data,
        questions,
        platforms: config.platforms,
        sampleCount: config.sampleCount,
        scheduleType: config.scheduleType,
        productName: turn.basic.productName,
        profile,
      });
    },
    (project) => {
      turn.project = project;
      turn.profile = profile;
      const count = questions.length;
      const platforms = config.platforms.join("、");
      turn.messages.push(
        message(
          diagnosisReady(turn) ? "诊断报告已生成" : "诊断任务已提交",
          "「" +
            turn.profile.brandName +
            "」共 " +
            count +
            " 条问句，检测平台为 " +
            platforms +
            "，每条问题采样 " +
            config.sampleCount +
            " 轮。" +
            (diagnosisReady(turn)
              ? "模拟诊断已完成，可直接查看报告。"
              : `任务计划于 ${config.startDate} 开始，请在诊断报告列表查看进度。`),
        ),
      );
      clearResearchDraft(scope);
    },
  );
};

onMounted(restoreDraft);
onBeforeUnmount(() => {
  disposed = true;
});
</script>

<style scoped>
.brand-page {
  --insight-text: #192c48;
  --insight-muted: #464646;
  --insight-accent: #2459cc;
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

.page-heading--with-steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 620px) minmax(0, 1fr);
  align-items: center;
  gap: 20px;
  min-height: 48px;
}

.page-heading--with-steps .page-heading-copy {
  justify-self: start;
}

.page-heading-steps {
  justify-self: center;
  width: 100%;
  min-width: 0;
}

.page-heading--with-steps .restart-btn {
  justify-self: end;
  margin-top: 0;
}

.page-heading-copy p {
  margin: 6px 0 16px;
  color: var(--insight-muted);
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
  color: var(--insight-muted);
  font-size: var(--geo-font-size-base);
  box-shadow: 0 1px 2px rgb(15 35 95 / 4%);
}

.restart-btn:hover {
  border-color: #c9d8ff;
  background: #f7f9ff;
  color: var(--insight-accent);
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

.chat-log {
  --chat-title: 18px;
  --chat-small: calc(var(--geo-font-size-base) - 2px);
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
  overflow-wrap: anywhere;
  width: fit-content;
  max-width: 100%;
  padding: 11px 16px;
  border: 1px solid #e8edf5;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(23 43 99 / 4%);
  color: var(--insight-text);
  font-size: 14px;
  white-space: pre-line;
  line-height: 1.75;
}

.msg-body :deep(.el-button) {
  font-size: var(--geo-font-size-base);
}

.basic-card {
  overflow: hidden;
  border: 1px solid #e8edf5;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 4px 14px rgb(23 43 99 / 5%);
}

.basic-list {
  display: grid;
  gap: 9px;
  padding: 14px 19px 16px;
}

.basic-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 11px 14px;
  border: 1px solid #eef1f6;
  border-radius: 10px;
  background: #f7f9fc;
}

.basic-num {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: linear-gradient(145deg, #4c8dff, #2f6bff);
  box-shadow: 0 3px 8px rgb(47 107 255 / 22%);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
}

.basic-row p {
  margin: 0;
  color: var(--insight-text);
  font-size: 14px;
  line-height: 1.75;
}

.basic-row strong {
  color: #16233a;
  font-weight: 700;
}

.basic-actions {
  padding: 0 19px 16px;
  display: flex;
  justify-content: flex-end;
}

.msg-row--user .bubble {
  text-align: right;
  border-color: #dbe7ff;
  background: #eaf1ff;
  color: var(--insight-accent);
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
  color: var(--insight-text);
  font-size: 18px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.landing-sub {
  max-width: 720px;
  margin: 12px 0 0;
  color: var(--insight-muted);
  font-size: 14px;
  line-height: 1.7;
}

.landing-sub p {
  margin: 0;
  text-wrap: balance;
}

.landing-sub p + p {
  margin-top: 6px;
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
  color: var(--insight-text);
  font-size: 16px;
}

.landing-form :deep(.el-input__inner::placeholder) {
  color: var(--insight-muted);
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
  font-size: 16px;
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
  font-size: 16px;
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
  color: var(--insight-text);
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
  color: var(--insight-accent);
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
    font-size: 18px;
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
.msg-body :deep(.research-card) {
  box-sizing: border-box;
}

.turn-foot {
  display: flex;
  justify-content: flex-end;
  margin: 8px 0 0;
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
  color: var(--insight-muted);
  font: inherit;
  font-size: var(--geo-font-size-base);
  cursor: pointer;
  transition: color 0.2s;
}

.sample-tip:hover {
  color: var(--insight-accent);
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
  color: var(--insight-text);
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
  color: var(--insight-muted);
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
  color: var(--insight-text);
  font-size: var(--geo-font-size-base);
}

.composer-controls :deep(.el-input__prefix) {
  color: var(--insight-muted);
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
  color: var(--insight-muted);
  font-size: var(--geo-font-size-base);
  line-height: 1.5;
}

/* 手机端：头部步骤与对话区域纵向堆叠 */
@media (max-width: 768px) {
  .brand-page {
    gap: 12px;
  }

  .page-heading--with-steps {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .page-heading--with-steps .restart-btn {
    align-self: flex-end;
  }

  .chat-log {
    padding: 14px 14px 8px;
  }

  .composer {
    padding: 12px 14px 14px;
  }

  .msg-avatar {
    display: none;
  }

  .bubble {
    padding: 9px 12px;
  }
}
</style>
