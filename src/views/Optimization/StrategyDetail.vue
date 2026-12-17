<template>
  <div class="strategy-detail">
    <LoadingPanel v-if="detail.loading" />

    <ErrorBar
      v-else-if="detail.error"
      :message="detail.error"
      @retry="loadStrategy"
    />

    <template v-else-if="detail.project">
      <p class="detail-meta">
        <strong>{{ detail.project.project_name }}</strong>
        <ElTag
          :type="projectStatusInfo?.tagType || 'info'"
          size="small"
          round
        >
          {{ projectStatusInfo?.text || "—" }}
        </ElTag>
        <span>
          项目周期：{{
            formatDateRange(detail.project.start_date, detail.project.end_date)
          }}
        </span>
        <span>创建时间：{{ formatDateTime(detail.project.create_at) }}</span>
      </p>

      <!-- 项目综合分析范围 -->
      <article class="panel-card">
        <header class="panel-head">
          <strong>综合分析范围</strong>
          <ElButton
            type="primary"
            link
            @click="openReport"
          >
            查看诊断报告列表
          </ElButton>
        </header>
        <p class="field-text">
          {{ detail.project.project_name }} · {{ analysisScopeText }}
        </p>
      </article>

      <!-- 优化策略详情 -->
      <article
        v-if="canGenerate || strategy"
        class="panel-card strategy-panel"
      >
        <header class="panel-head">
          <strong class="strategy-panel__title">
            <ElIcon>
              <MagicStick />
            </ElIcon>
            优化策略
          </strong>
          <ElTag
            v-if="strategyStatus && !draft"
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
            综合当前项目已完成且有结果的诊断轮次生成草案，确认策略后即可生成文章。
          </p>
          <footer class="card-actions">
            <ElButton
              type="primary"
              :loading="task.type === 'draft'"
              :disabled="!canGenerate"
              @click="handleGenerateDraft"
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
                v-model="draft.goal"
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
                v-model="draft.action"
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
                v-model="draft.retest_metric"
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
                v-model="draft.keywords"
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
                v-model="draft.direction"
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
                v-model="draft.content_suggestion"
                type="textarea"
                :rows="2"
                placeholder="建议产出的内容主题"
              />
            </label>
          </div>
          <footer class="card-actions">
            <ElButton
              :disabled="busy || !canGenerate"
              @click="handleGenerateDraft"
            >
              重新生成
            </ElButton>
            <ElButton
              type="primary"
              :disabled="task.type === 'draft'"
              :loading="task.saving"
              @click="handleSaveStrategy"
            >
              确认优化策略
            </ElButton>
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
              :disabled="busy || !canGenerate"
              @click="handleGenerateDraft"
            >
              重新生成
            </ElButton>
            <ElButton
              v-if="!article"
              type="primary"
              :disabled="task.type === 'draft'"
              :loading="task.type === 'article'"
              @click="handleGenerateArticle"
            >
              生成文章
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
        v-if="article && !draft"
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
        :text="task.text"
      />
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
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
  MagicStick,
} from "@element-plus/icons-vue";
import LoadingPanel from "../../components/LoadingPanel.vue";
import ErrorBar from "../../components/ErrorBar.vue";
import AgentThinking from "../BrandResearch/components/AgentThinking.vue";
import useTaskPolling from "../../hooks/useTaskPolling.js";
import {
  getProjectStatus,
  getStrategyStatus,
} from "../../utils/projectStatus.js";
import { getProjectMonitorRounds } from "../../apis/project.js";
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

/*
 * 优化策略详情页
 * @param projectId 项目 ID
 * @param strategyId 优化策略 ID
 */
const props = defineProps({
  projectId: {
    type: String,
    required: true,
  },
  strategyId: {
    type: String,
    default: "",
  },
});

const router = useRouter();

// 项目详情及行动进度
const detail = reactive({
  project: null,
  rounds: [],
  actionDoneIds: [],
  loading: false,
  error: "",
});

// 策略草案编辑数据
const draft = ref(null);

// 异步任务状态，type 为 draft 或 article
const task = reactive({
  type: "",
  text: "",
  saving: false,
});
const { polling, run: pollTask } = useTaskPolling();

const busy = computed(() => Boolean(task.type) || task.saving);
const canGenerate = computed(() => detail.rounds.length > 0);
const analysisScopeText = computed(() => {
  if (!canGenerate.value) return "暂无可用结果，请先完成诊断。";
  if (draft.value) return "本次草案已综合生成时所有已完成且有结果的诊断轮次。";
  const numbers = detail.rounds.map((round) => round.round_no).join("、");
  return `生成草案将综合第 ${numbers} 轮诊断结果，共 ${detail.rounds.length} 轮。`;
});
const projectStatusInfo = computed(() =>
  getProjectStatus(detail.project?.project_status),
);
const strategy = computed(() => detail.project?.strategy || null);
const strategyStatus = computed(() =>
  getStrategyStatus(strategy.value?.status),
);
const article = computed(() => strategy.value?.article || null);
const articleBlocks = computed(() => parseArticle(article.value?.body));
const actions = computed(() =>
  toActions(strategy.value.action).map((action) => ({
    ...action,
    done: detail.actionDoneIds.includes(action.id),
  })),
);
const doneActionCount = computed(
  () => actions.value.filter((action) => action.done).length,
);

// 切换行动完成状态
const toggleAction = (id) => {
  const list = detail.actionDoneIds.includes(id)
    ? detail.actionDoneIds.filter((item) => item !== id)
    : [...detail.actionDoneIds, id];
  detail.actionDoneIds = list;
  saveActionProgress(strategy.value?.strategy_id, list);
};

let disposed = false;
const openReport = () => router.push("/projects");

const loadStrategy = () => {
  detail.loading = true;
  detail.error = "";
  return Promise.all([
    getOptimizeProjectDetail({
      project_id: props.projectId,
      strategy_id: props.strategyId,
    }),
    getProjectMonitorRounds({ project_id: props.projectId }),
  ])
    .then(([detailResponse, historyResponse]) => {
      if (disposed) return;
      if (detailResponse.code === 200 && historyResponse.code === 200) {
        detail.project = detailResponse.data;
        detail.rounds = historyResponse.data.lists
          .filter(
            (round) => round.status === "completed" && round.results.length > 0,
          )
          .reverse();
        if (strategy.value) {
          detail.actionDoneIds = readActionProgress(strategy.value.strategy_id);
        }
      }
    })
    .catch((error) => {
      detail.error = error.message || "优化策略加载失败，请重试。";
    })
    .finally(() => {
      detail.loading = false;
    });
};

// 执行异步任务并统一处理轮询、错误和收尾
const runTask = ({ type, text, request, onSuccess, errorText }) => {
  if (busy.value) return;
  task.type = type;
  task.text = text;
  request()
    .then((response) => {
      if (!disposed && response.code === 200) {
        return pollTask(response.data.task_id);
      }
    })
    .then((result) => {
      if (disposed || !result) return;
      return onSuccess(result);
    })
    .catch((error) => {
      if (!disposed) ElMessage.error(error.message || errorText);
    })
    .finally(() => {
      task.type = "";
    });
};

const handleGenerateDraft = () => {
  if (!canGenerate.value) return;
  runTask({
    type: "draft",
    text: "正在综合诊断结果生成策略草案…",
    request: () => generateOptimizeStrategy({ project_id: props.projectId }),
    onSuccess: (result) => {
      draft.value = result;
    },
    errorText: "生成策略草案失败，请重试。",
  });
};

const handleSaveStrategy = () => {
  if (busy.value) return;
  const fields = {
    goal: draft.value.goal,
    action: draft.value.action,
    retest_metric: draft.value.retest_metric,
    direction: draft.value.direction,
    keywords: draft.value.keywords,
    content_suggestion: draft.value.content_suggestion,
  };
  if (Object.values(fields).some((value) => !value.trim())) {
    ElMessage.warning("请填写完整的优化策略。");
    return;
  }
  task.saving = true;
  saveOptimizeStrategy({
    project_id: props.projectId,
    strategy_id: strategy.value?.strategy_id,
    ...fields,
  })
    .then((response) => {
      if (disposed) return;
      if (response.code === 200) {
        const saved = response.data;
        ElMessage.success("优化策略已保存。");
        draft.value = null;
        if (String(saved.strategy_id) === props.strategyId)
          return loadStrategy();
        return router.replace({
          path: "/optimization",
          query: {
            project: props.projectId,
            strategy: saved.strategy_id,
          },
        });
      }
    })
    .catch((error) => {
      ElMessage.error(error.message || "保存失败，请重试。");
    })
    .finally(() => {
      task.saving = false;
    });
};

const handleGenerateArticle = () => {
  runTask({
    type: "article",
    text: "正在按优化策略撰写文章…",
    request: () =>
      executeOptimizeStrategy({
        project_id: props.projectId,
        strategy_id: strategy.value.strategy_id,
      }),
    onSuccess: loadStrategy,
    errorText: "生成文章失败，请重试。",
  });
};

onMounted(loadStrategy);
onBeforeUnmount(() => {
  disposed = true;
});
</script>

<style scoped>
.strategy-detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

/* 优化策略卡片 */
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

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.field--wide {
  grid-column: 1 / -1;
}

.field-text.quote {
  padding: 10px 12px;
  border-radius: 10px;
  background: #f7f9ff;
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
