<template>
  <div class="strategy-detail">
    <p
      v-if="loading"
      class="detail-hint"
    >
      正在加载优化项目…
    </p>

    <p
      v-else-if="error"
      class="error-bar"
      role="alert"
    >
      <span>{{ error }}</span>
      <ElButton
        link
        type="primary"
        @click="load"
        >重试</ElButton
      >
    </p>

    <template v-else-if="project">
      <p class="detail-meta">
        <strong>{{ project.project_name }}</strong>
        <ElTag
          :type="projectStatusInfo?.tagType || 'info'"
          size="small"
          round
        >
          {{ projectStatusInfo?.text || "—" }}
        </ElTag>
        <span>
          项目周期：{{ formatDateRange(project.start_date, project.end_date) }}
        </span>
        <span>创建时间：{{ formatDateTime(project.create_at) }}</span>
      </p>

      <article class="panel-card source-panel">
        <header class="panel-head">
          <strong>问题证据溯源</strong>
          <span class="panel-status">
            {{
              round
                ? `第 ${round.round_no} 轮 · ${formatDateTime(round.round_time)}`
                : "暂无监测轮次"
            }}
          </span>
        </header>

        <template v-if="round">
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <QuestionFilled />
              </ElIcon>
              监测问题
            </span>
            <p class="field-text">{{ round.question || "—" }}</p>
          </div>
          <div class="field-grid">
            <div class="field">
              <span class="field-label">
                <ElIcon>
                  <Monitor />
                </ElIcon>
                目标平台
              </span>
              <p class="field-text">
                <template v-if="isAllScope">
                  <span
                    v-for="item in problemResults"
                    :key="item.platform"
                    class="platform-chip"
                    :style="{
                      '--platform-color': platformColor(item.platform),
                    }"
                  >
                    <span class="platform-chip__dot"></span>
                    {{ item.platform }}
                  </span>
                </template>
                <span
                  v-else-if="targetResult"
                  class="platform-chip"
                  :style="{
                    '--platform-color': platformColor(targetResult.platform),
                  }"
                >
                  <span class="platform-chip__dot"></span>
                  {{ targetResult.platform }}
                </span>
                <span v-else>—</span>
              </p>
            </div>
            <div class="field">
              <span class="field-label">
                <ElIcon>
                  <Link />
                </ElIcon>
                引用来源
              </span>
              <p class="field-text">
                {{
                  isAllScope
                    ? `综合覆盖 ${problemResults.length} 个问题平台`
                    : targetResult?.source || "暂无引用来源"
                }}
              </p>
            </div>
          </div>
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <ChatDotRound />
              </ElIcon>
              平台回答
            </span>
            <p class="field-text quote">
              {{
                isAllScope
                  ? "综合本轮多个平台的问题，见下方「本轮平台表现」与「缺失项」。"
                  : targetResult?.answer || "暂无回答内容"
              }}
            </p>
          </div>
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <WarningFilled />
              </ElIcon>
              缺失项
            </span>
            <ul
              v-if="missingEvidence.length"
              class="missing-list"
            >
              <li
                v-for="item in missingEvidence"
                :key="item"
              >
                {{ item }}
              </li>
            </ul>
            <p
              v-else
              class="field-text"
            >
              本轮未发现明显缺失项。
            </p>
          </div>
          <div
            v-if="round.results?.length"
            class="field"
          >
            <span class="field-label">
              <ElIcon>
                <DataAnalysis />
              </ElIcon>
              本轮平台表现
            </span>
            <ul class="platform-list">
              <li
                v-for="item in round.results"
                :key="item.platform"
                class="platform-row"
              >
                <span
                  class="platform-chip"
                  :style="{ '--platform-color': platformColor(item.platform) }"
                >
                  <span class="platform-chip__dot"></span>{{ item.platform }}
                </span>
                <span
                  class="result-flag"
                  :class="
                    item.mentionCount ? 'result-flag--yes' : 'result-flag--no'
                  "
                >
                  品牌提及率 {{ rateText(item.brandMentionRate) }}
                </span>
                <span
                  class="result-flag"
                  :class="item.cited ? 'result-flag--yes' : 'result-flag--no'"
                >
                  官网引用率 {{ rateText(item.officialCiteRate) }}
                </span>
                <span :class="{ 'text-muted': !item.position }">
                  {{ item.position ? `第 ${item.position} 位` : "未上榜" }}
                </span>
                <span
                  class="result-flag"
                  :class="`result-flag--${item.sentiment}`"
                >
                  {{ SENTIMENT_LABELS[item.sentiment] }}
                </span>
              </li>
            </ul>
          </div>
        </template>
        <p
          v-else
          class="step-hint"
        >
          该项目还没有监测轮次，请先在品牌项目完成一轮监测。
        </p>
      </article>

      <article class="panel-card strategy-panel">
        <header class="panel-head">
          <strong class="strategy-panel__title">
            <ElIcon>
              <MagicStick />
            </ElIcon>
            优化计划
          </strong>
          <ElTag
            v-if="strategyStatus"
            :type="strategyStatus.tagType"
            size="small"
            round
          >
            {{ strategyStatus.text }}
          </ElTag>
          <span
            v-else
            class="panel-status"
          >
            {{ draft ? "待确认" : "待生成" }}
          </span>
        </header>

        <section v-if="!strategy && !draft">
          <p class="step-hint">
            根据本轮监测结果生成策略草案，确认优化目标与行动后即可执行。
          </p>
          <footer class="card-actions">
            <ElButton
              type="primary"
              :loading="generating"
              :disabled="!canGenerate"
              @click="handleGenerate"
            >
              生成策略草案
            </ElButton>
          </footer>
        </section>

        <template v-else-if="draft">
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <ChatDotRound />
              </ElIcon>
              分析结论
            </span>
            <p class="field-text quote">{{ draft.conclusion }}</p>
          </div>
          <div class="field-grid">
            <label class="field">
              <span class="field-label">
                <ElIcon>
                  <Aim />
                </ElIcon>
                优化目标
              </span>
              <ElInput
                v-model="form.goal"
                type="textarea"
                :rows="2"
                placeholder="说明这次希望改善的指标"
              />
            </label>
            <label class="field">
              <span class="field-label">
                <ElIcon>
                  <List />
                </ElIcon>
                优化行动
              </span>
              <ElInput
                v-model="form.action"
                type="textarea"
                :rows="2"
                placeholder="列出要补充或修改的品牌资料"
              />
            </label>
            <label class="field">
              <span class="field-label">
                <ElIcon>
                  <DataAnalysis />
                </ElIcon>
                复测指标
              </span>
              <ElInput
                v-model="form.retest_metric"
                placeholder="下一轮监测要验证的指标"
              />
            </label>
            <label class="field">
              <span class="field-label">
                <ElIcon>
                  <CollectionTag />
                </ElIcon>
                核心关键词
              </span>
              <ElInput
                v-model="form.keywords"
                placeholder="以顿号分隔"
              />
            </label>
            <label class="field field--wide">
              <span class="field-label">
                <ElIcon>
                  <Compass />
                </ElIcon>
                优化方向
              </span>
              <ElInput
                v-model="form.direction"
                type="textarea"
                :rows="2"
                placeholder="说明内容调整的整体方向"
              />
            </label>
            <label class="field field--wide">
              <span class="field-label">
                <ElIcon>
                  <EditPen />
                </ElIcon>
                内容建议
              </span>
              <ElInput
                v-model="form.content_suggestion"
                type="textarea"
                :rows="2"
                placeholder="建议产出的内容主题"
              />
            </label>
          </div>
          <footer class="card-actions">
            <ElButton
              :disabled="saving || generating"
              @click="handleGenerate"
              >重新生成</ElButton
            >
            <ElButton
              type="primary"
              :loading="saving"
              @click="handleSave"
              >确认优化计划</ElButton
            >
          </footer>
        </template>

        <template v-else>
          <div class="strategy-goal">
            <span class="strategy-goal__label">
              <ElIcon>
                <Aim />
              </ElIcon>
              优化目标
            </span>
            <p class="strategy-goal__text">{{ strategy.goal || "—" }}</p>
          </div>
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <List />
              </ElIcon>
              优化行动
            </span>
            <template v-if="actions.length">
              <ul class="action-list">
                <li
                  v-for="item in actions"
                  :key="item.id"
                  class="action-row"
                  :class="{ 'action-row--done': item.done }"
                >
                  <ElCheckbox
                    :model-value="item.done"
                    @change="toggleAction(item.id)"
                  />
                  <div class="action-copy">
                    <p class="action-text">{{ item.text }}</p>
                    <span class="action-tag">
                      {{ ACTION_LABELS[item.category] }}
                    </span>
                  </div>
                </li>
              </ul>
              <p class="action-hint">
                已勾选 {{ doneActionCount }}/{{ actions.length }}
                项；勾选仅记录执行进度，不影响生成文章。
              </p>
            </template>
            <p
              v-else
              class="field-text"
            >
              暂无优化行动。
            </p>
          </div>
          <div class="field-grid">
            <div class="field">
              <span class="field-label">
                <ElIcon>
                  <DataAnalysis />
                </ElIcon>
                复测指标
              </span>
              <p class="field-text">{{ strategy.retest_metric || "—" }}</p>
            </div>
            <div class="field">
              <span class="field-label">
                <ElIcon>
                  <CollectionTag />
                </ElIcon>
                核心关键词
              </span>
              <p class="field-text">{{ strategy.keywords || "—" }}</p>
            </div>
          </div>
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <Compass />
              </ElIcon>
              优化方向
            </span>
            <p class="field-text">{{ strategy.direction || "—" }}</p>
          </div>
          <div class="field">
            <span class="field-label">
              <ElIcon>
                <EditPen />
              </ElIcon>
              内容建议
            </span>
            <p class="field-text">{{ strategy.content_suggestion || "—" }}</p>
          </div>
          <footer class="card-actions">
            <ElButton
              :disabled="saving || generating"
              @click="handleGenerate"
              >重新生成</ElButton
            >
            <ElButton
              v-if="!article"
              type="primary"
              :loading="executing"
              @click="handleExecute"
            >
              执行并生成文章
            </ElButton>
            <span
              v-else
              class="panel-status"
              >本次优化已完成，可在下方查看文章。</span
            >
          </footer>
        </template>
      </article>

      <article
        v-if="article"
        class="panel-card"
      >
        <header class="panel-head">
          <strong>{{ article.title }}</strong>
          <span class="panel-status">
            {{ formatDateTime(article.create_at) }}
          </span>
        </header>
        <section
          v-for="(block, index) in articleBlocks"
          :key="index"
          class="article-block"
        >
          <h4
            v-if="block.title"
            class="article-block__title"
          >
            {{ block.title }}
          </h4>
          <p class="field-text">{{ block.text }}</p>
        </section>
        <p
          v-if="!articleBlocks.length"
          class="field-text"
        >
          文章正文为空。
        </p>
        <ElButton
          type="primary"
          @click="
            router.push({
              path: '/content-production',
              query: { article: article.article_id },
            })
          "
          >查看并审核文章
        </ElButton>
      </article>

      <AgentThinking
        v-if="polling"
        :text="taskText"
      />
    </template>

    <p
      v-else
      class="detail-hint"
    >
      未找到对应的优化项目，请从优化计划列表进入。
    </p>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElCheckbox,
  ElIcon,
  ElInput,
  ElMessage,
  ElTag,
} from "element-plus";
import {
  Aim,
  ChatDotRound,
  CollectionTag,
  Compass,
  DataAnalysis,
  EditPen,
  List,
  Link,
  MagicStick,
  Monitor,
  QuestionFilled,
  WarningFilled,
} from "@element-plus/icons-vue";
import AgentThinking from "../BrandResearch/components/AgentThinking.vue";
import useTaskPolling from "../../hooks/useTaskPolling.js";
import {
  getProjectStatus,
  getStrategyStatus,
} from "../../utils/projectStatus.js";
import { platformColor } from "../../utils/platformTheme.js";
import { SENTIMENT_LABELS } from "../../utils/monitorConfig.js";
import {
  ACTION_LABELS,
  readActionProgress,
  saveActionProgress,
  toActions,
} from "../../utils/strategyActions.js";
import { parseArticle } from "../../utils/geoArticle.js";
import { formatDateRange, formatDateTime } from "../../utils/dateFormat.js";
import {
  executeOptimizeStrategy,
  generateOptimizeStrategy,
  getOptimizeProjectDetail,
  saveOptimizeStrategy,
} from "../../apis/optimization.js";

/** 把接口返回的百分比格式化为展示文案。 */
const rateText = (rate) => {
  return rate === null || rate === undefined ? "—" : `${rate}%`;
};

const props = defineProps({
  /** 优化项目 ID。 */
  projectId: { type: String, required: true },
  /** 已保存的策略 ID，为空表示从监测结果创建。 */
  strategyId: { type: String, default: "" },
  /** 来源监测轮次 ID，从监测结果进入时传入。 */
  roundId: { type: String, default: "" },
  /** 来源平台，从监测结果进入时传入。 */
  platform: { type: String, default: "" },
  /** 计划范围，all 表示覆盖本轮全部问题平台的综合计划。 */
  scope: { type: String, default: "" },
});

const router = useRouter();
const project = ref(null);
const draft = ref(null);
const loading = ref(false);
const error = ref("");
const generating = ref(false);
const saving = ref(false);
const executing = ref(false);
const taskText = ref("");
const form = reactive({
  goal: "",
  action: "",
  retest_metric: "",
  direction: "",
  keywords: "",
  content_suggestion: "",
});
const { polling, run: pollTask } = useTaskPolling();

/** 项目状态（completed 显示监测完成） */
const projectStatusInfo = computed(() => {
  const info = getProjectStatus(project.value?.project_status);
  if (!info) return null;
  if (project.value.project_status === "completed") {
    return { ...info, text: "监测完成" };
  }
  return info;
});

const round = computed(() => project.value?.round || null);
const strategy = computed(() => project.value?.strategy || null);
/** 策略状态展示信息，未生成或状态未知时为 null。 */
const strategyStatus = computed(() =>
  getStrategyStatus(strategy.value?.status),
);
const article = computed(() => strategy.value?.article || null);
/** 文章正文分块，与内容生产页共用同一套解析规则。 */
const articleBlocks = computed(() => parseArticle(article.value?.body));
const canGenerate = computed(() => Boolean(round.value?.results?.length));

/** 已勾选的行动 ID，按策略维度从本地存储恢复。 */
const actionDoneIds = ref([]);

/** 接口返回的行动清单，未带后端接口时由行动描述派生。 */
const baseActions = computed(() => toActions(strategy.value || {}));

/** 优化行动清单，勾选状态以本地记录为准，允许取消后端已标记完成的项。 */
const actions = computed(() =>
  baseActions.value.map((action) => ({
    ...action,
    done: actionDoneIds.value.includes(action.id),
  })),
);

/** 已完成行动数量，用于进度提示。 */
const doneActionCount = computed(
  () => actions.value.filter((action) => action.done).length,
);

/**
 * 切换行动完成状态，仅记录执行进度，不阻塞生成文章。
 * @param {string} id 行动 ID。
 * @returns {void}
 */
const toggleAction = (id) => {
  const list = actionDoneIds.value.includes(id)
    ? actionDoneIds.value.filter((item) => item !== id)
    : [...actionDoneIds.value, id];
  actionDoneIds.value = list;
  saveActionProgress(strategy.value?.strategy_id, list);
};

/** 是否覆盖本轮全部问题平台的综合计划。 */
const isAllScope = computed(() => props.scope === "all");

/** 目标平台对应的监测结果，优先使用入口指定的平台；综合计划不锁定单一平台。 */
const targetResult = computed(() => {
  if (isAllScope.value) return null;
  const results = round.value?.results || [];
  const platform = props.platform || strategy.value?.platform || "";
  return (
    results.find((item) => item.platform === platform) || results[0] || null
  );
});

/** 本轮所有需要优化的平台（参数偏差 / 未提及 / 未引用官网）。 */
const problemResults = computed(() => {
  const results = round.value?.results || [];
  const rows = results.filter(
    (item) =>
      (item.factIssues || []).length || !item.mentionCount || !item.cited,
  );
  return rows.length ? rows : results;
});

/** 目标平台暴露的缺失项，用于问题证据溯源；综合计划汇总全部问题平台。 */
const missingEvidence = computed(() => {
  if (isAllScope.value) {
    const rows = [];
    problemResults.value.forEach((result) => {
      (result.factIssues || []).forEach((issue) => {
        rows.push(
          `${result.platform}：${issue.label} 官网为${issue.expected}，回答写为${issue.actual}`,
        );
      });
      if (!result.mentionCount)
        rows.push(`${result.platform}：本轮回答未提及品牌`);
      if (!result.cited) rows.push(`${result.platform}：官网资料未被引用`);
    });
    return rows;
  }
  const result = targetResult.value;
  if (!result) return [];
  const rows = (result.factIssues || []).map(
    (issue) =>
      `参数偏差：${issue.label} 官网为${issue.expected}，回答写为${issue.actual}`,
  );
  if (!result.mentionCount) rows.push("本轮回答未提及品牌");
  if (!result.cited) rows.push("官网资料未被引用");
  return rows;
});

/**
 * 读取优化项目详情，包含来源监测轮次与已保存的策略。
 * @returns {Promise<void>} 无返回值。
 */
const load = () => {
  if (!props.projectId) return Promise.resolve();
  loading.value = true;
  error.value = "";
  return getOptimizeProjectDetail({
    project_id: props.projectId,
    strategy_id: props.strategyId,
    round_id: props.roundId,
  })
    .then((resData) => {
      if (resData.code !== 200 || !resData.data) {
        error.value = resData.message || "优化项目加载失败，请重试。";
        return;
      }
      project.value = resData.data;
      draft.value = null;
    })
    .catch(() => {
      error.value = "优化项目加载失败，请重试。";
    })
    .finally(() => {
      loading.value = false;
    });
};

/**
 * 用草案内容回填可编辑表单。
 * @param {Object} source 草案数据。
 * @returns {void}
 */
const fillForm = (source) => {
  form.goal = source.goal || "";
  form.action = source.action || "";
  form.retest_metric = source.retest_metric || "";
  form.direction = source.direction || "";
  form.keywords = source.keywords || "";
  form.content_suggestion = source.content_suggestion || "";
};

/**
 * 生成策略草案：先发起任务，再轮询任务状态直到完成。
 * @returns {Promise<void>} 无返回值。
 */
const handleGenerate = () => {
  if (generating.value || !canGenerate.value) return Promise.resolve();
  generating.value = true;
  taskText.value = "正在分析本轮监测结果…";
  return generateOptimizeStrategy({
    project_id: props.projectId,
    round_id: round.value?.round_id,
    platform: isAllScope.value ? "" : targetResult.value?.platform || "",
  })
    .then((resData) => {
      if (resData.code !== 200 || !resData.data?.task_id) {
        throw new Error(resData.message || "策略草案生成失败，请重试。");
      }
      taskText.value = "正在生成优化目标与行动建议…";
      return pollTask(resData.data.task_id);
    })
    .then((result) => {
      draft.value = result;
      fillForm(result);
    })
    .catch((err) => {
      ElMessage.error(err?.message || "策略草案生成失败，请重试。");
    })
    .finally(() => {
      generating.value = false;
      taskText.value = "";
    });
};

/**
 * 保存优化计划，未保存过时创建策略。
 * @returns {Promise<void>} 无返回值。
 */
const handleSave = () => {
  if (saving.value) return Promise.resolve();
  if (Object.values(form).some((value) => !String(value).trim())) {
    ElMessage.warning("请填写完整的优化计划。");
    return Promise.resolve();
  }
  saving.value = true;
  return saveOptimizeStrategy({
    project_id: props.projectId,
    strategy_id: strategy.value?.strategy_id || "",
    round_id: round.value?.round_id || "",
    platform: isAllScope.value
      ? ""
      : draft.value?.platform || targetResult.value?.platform || "",
    question: round.value?.question || "",
    answer: isAllScope.value ? "" : targetResult.value?.answer || "",
    source: isAllScope.value ? "" : targetResult.value?.source || "",
    ...form,
  })
    .then((resData) => {
      if (resData.code !== 200 || !resData.data?.strategy_id) {
        ElMessage.error(resData.message || "保存失败，请重试。");
        return null;
      }
      ElMessage.success("优化计划已保存。");
      draft.value = null;
      const strategyId = resData.data.strategy_id;
      if (String(strategyId) === String(props.strategyId)) return load();
      return router.replace({
        path: "/optimization",
        query: { project: props.projectId, strategy: strategyId },
      });
    })
    .catch(() => {
      ElMessage.error("保存失败，请重试。");
    })
    .finally(() => {
      saving.value = false;
    });
};

/**
 * 执行优化计划并生成文章。
 * @returns {Promise<void>} 无返回值。
 */
const handleExecute = () => {
  if (executing.value || !strategy.value) return Promise.resolve();
  executing.value = true;
  taskText.value = "正在按优化计划撰写文章…";
  return executeOptimizeStrategy({
    project_id: props.projectId,
    strategy_id: strategy.value.strategy_id,
  })
    .then((resData) => {
      if (resData.code !== 200 || !resData.data?.task_id) {
        throw new Error(resData.message || "执行失败，请重试。");
      }
      taskText.value = "正在校验品牌信息与引用来源…";
      return pollTask(resData.data.task_id);
    })
    .then(() => load())
    .catch((err) => {
      ElMessage.error(err?.message || "执行失败，请重试。");
    })
    .finally(() => {
      executing.value = false;
      taskText.value = "";
    });
};

watch(() => [props.projectId, props.strategyId, props.roundId], load, {
  immediate: true,
});

// 策略切换后恢复勾选进度：本地有记录时以本地为准，否则回落到后端已完成项。
watch(
  () => strategy.value?.strategy_id,
  (strategyId) => {
    const backendDone = baseActions.value
      .filter((action) => action.done)
      .map((action) => action.id);
    actionDoneIds.value = readActionProgress(strategyId) ?? backendDone;
  },
  { immediate: true },
);
</script>

<style scoped>
.strategy-detail {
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
  margin: 0;
  padding: 12px 14px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  background: #fff;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.panel-card {
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  background: #fff;
}

.source-panel .field {
  padding: 10px 12px;
  border-radius: 10px;
  background: #f7f9fe;
}

.source-panel .field-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #1e293b;
  font-weight: 700;
}

.source-panel .field-label .el-icon {
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
}

.source-panel .field-text.quote {
  background: #eef3ff;
}

/* 优化计划卡片 */
.strategy-panel__title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.strategy-panel__title .el-icon {
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
}

.strategy-panel .field-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #1e293b;
  font-weight: 700;
}

.strategy-panel .field-label .el-icon {
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
}

/* 优化目标重点卡片 */
.strategy-goal {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
  padding: 14px 16px;
  border: 1px solid #d9e6ff;
  border-radius: 10px;
  background: linear-gradient(135deg, #f5f8ff, #eef3ff);
}

.strategy-goal__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 700;
}

.strategy-goal__label .el-icon {
  font-size: var(--geo-font-size-base);
}

.strategy-goal__text {
  margin: 0;
  color: #1e293b;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 1.6;
  white-space: pre-line;
  overflow-wrap: anywhere;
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
  overflow-wrap: anywhere;
}

.panel-status {
  flex: 0 0 auto;
  color: var(--el-color-success);
  font-size: var(--geo-font-size-base);
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}

.field--wide {
  grid-column: 1 / -1;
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
  overflow-wrap: anywhere;
}

.field-text.quote {
  padding: 10px 12px;
  border-radius: 10px;
  background: #f7f9ff;
}

.missing-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding-left: 18px;
  color: var(--el-color-warning-dark-2);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
}

.article-block {
  margin-bottom: 10px;
}

.article-block__title {
  margin: 0 0 4px;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.platform-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.action-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fbfcfe;
}

.action-row--done {
  background: var(--el-color-success-light-9);
}

.action-copy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  min-width: 0;
}

.action-text {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.action-row--done .action-text {
  color: var(--el-text-color-secondary);
  text-decoration: line-through;
}

.action-tag {
  flex: 0 0 auto;
  padding: 0 7px;
  border-radius: 8px;
  background: #eef3ff;
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
  line-height: 18px;
}

.action-hint {
  margin: 6px 0 0;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.platform-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fbfcfe;
}

.result-flag {
  padding: 0 7px;
  border-radius: 8px;
  font-size: var(--geo-font-size-base);
  line-height: 18px;
}

.result-flag--yes,
.result-flag--positive {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.result-flag--no,
.result-flag--negative {
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}

.result-flag--neutral {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}

.text-muted {
  color: var(--el-text-color-secondary);
}

.step-hint {
  margin: 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.card-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}

@media (max-width: 720px) {
  .field-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .field--wide {
    grid-column: auto;
  }
}
</style>
