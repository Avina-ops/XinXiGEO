<template>
  <div class="reply-detail">
    <header class="header-container">
      <div class="detail-title-wrap">
        <ElButton
          class="back-button"
          :icon="Back"
          @click="backToList"
        >
          <span class="label-full">返回回复明细</span>
          <span class="label-short">返回</span>
        </ElButton>
        <h1 class="header-title">
          回复详情<span v-if="detail.projectName">
            —— {{ detail.projectName }}
          </span>
        </h1>
      </div>
    </header>

    <ErrorBar
      v-if="detail.error"
      :message="detail.error"
      @retry="load"
    />

    <div
      v-else
      v-loading="detail.loading"
      class="detail-body"
    >
      <p
        v-if="!detail.loading && !detail.record"
        class="empty-tip"
      >
        暂无回复详情
      </p>

      <template v-if="detail.record">
        <section class="panel-card detail-card">
          <header class="panel-head">
            <strong>
              <ElIcon><ChatLineSquare /></ElIcon>
              基本信息
            </strong>
            <span class="panel-tag">回复 ID {{ detail.record.id }}</span>
          </header>
          <h2 class="question">{{ display(detail.record.question) }}</h2>
          <div class="meta-row">
            <AiPlatform
              :name="detail.record.platform"
              show-name
            />
            <span>第 {{ display(detail.record.sample) }} 轮采样</span>
            <span>报告日期 {{ display(detail.record.date) }}</span>
          </div>
          <div class="tag-row">
            <ElTag
              v-for="[key, label] in statusTags"
              :key="key"
              :type="tagType(detail.record[key])"
              effect="light"
              size="small"
            >
              {{ label }}：{{ display(detail.record[key]) }}
            </ElTag>
          </div>
        </section>

        <section class="panel-card detail-card">
          <header class="panel-head">
            <strong>表现指标</strong>
            <span class="panel-tag">共 {{ metrics.length }} 项</span>
          </header>
          <div class="metric-grid">
            <div
              v-for="[key, label] in metrics"
              :key="key"
              class="metric-item"
            >
              <span class="metric-label">{{ label }}</span>
              <strong class="metric-value">{{
                display(detail.record[key])
              }}</strong>
            </div>
          </div>
        </section>

        <ElAlert
          v-if="riskHint"
          :title="riskHint"
          type="warning"
          :closable="false"
          show-icon
        />

        <section class="panel-card detail-card">
          <header class="panel-head">
            <strong>AI 回复原文</strong>
            <AiPlatform
              :name="detail.record.platform"
              show-name
            />
          </header>
          <div
            class="rich-text answer-text"
            v-html="formatText(detail.record.answer)"
          ></div>
        </section>

        <section class="panel-card detail-card">
          <header class="panel-head">
            <strong>内容核验</strong>
          </header>
          <div class="field">
            <span class="field-label">一票否决</span>
            <p class="field-text">{{ display(detail.record.veto) }}</p>
          </div>
          <div class="field">
            <span class="field-label">准确性说明</span>
            <p class="field-text">{{ display(detail.record.accuracyNote) }}</p>
          </div>
          <details class="sub-detail">
            <summary>
              准确性问题明细（{{ display(detail.record.accuracyCount) }} 项）
            </summary>
            <div
              class="rich-text"
              v-html="formatText(detail.record.accuracyIssues)"
            ></div>
          </details>
          <div class="field">
            <span class="field-label">时效性说明</span>
            <p class="field-text">{{ display(detail.record.freshnessNote) }}</p>
          </div>
          <details class="sub-detail">
            <summary>
              时效性问题明细（{{ display(detail.record.freshnessCount) }} 项）
            </summary>
            <div
              class="rich-text"
              v-html="formatText(detail.record.freshnessIssues)"
            />
          </details>
        </section>

        <section class="panel-card detail-card">
          <header class="panel-head">
            <strong>引用与依据</strong>
          </header>
          <div class="field">
            <span class="field-label">本品相关描述（原文）</span>
            <div
              class="rich-text"
              v-html="formatText(detail.record.snippets)"
            />
          </div>
          <div class="field">
            <span class="field-label">同答提及品牌</span>
            <p class="field-text">{{ display(detail.record.peers) }}</p>
          </div>
          <details class="sub-detail">
            <summary>核验来源</summary>
            <div
              class="rich-text"
              v-html="formatText(detail.record.verification)"
            />
          </details>
          <details class="sub-detail">
            <summary>引用来源</summary>
            <div
              class="rich-text"
              v-html="formatText(detail.record.sources)"
            />
          </details>
          <div class="field">
            <span class="field-label">商品卡</span>
            <p class="field-text">{{ display(detail.record.cards) }}</p>
          </div>
          <div class="field">
            <span class="field-label">截图链接</span>
            <p class="field-text">{{ display(detail.record.screenshot) }}</p>
          </div>
          <a
            v-if="detail.record.share"
            class="share-link"
            :href="detail.record.share"
            target="_blank"
            rel="noopener noreferrer"
          >
            打开原始对话 ↗
          </a>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import AiPlatform from "../../components/AiPlatform.vue";
import ErrorBar from "../../components/ErrorBar.vue";
import { computed, onBeforeUnmount, reactive, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Back, ChatLineSquare } from "@element-plus/icons-vue";
import { ElAlert, ElButton, ElIcon, ElTag } from "element-plus";
import { getReportReply } from "../../apis/reports.js";

const route = useRoute();
const router = useRouter();

const detail = reactive({
  projectName: "",
  record: null,
  loading: false,
  error: "",
});
let requestId = 0;

const display = (value) => (value === "" || value == null ? "—" : value);

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

// 将回复原文里的 **加粗** 标记转成真正的加粗，并保留换行。
const formatText = (value) =>
  escapeHtml(display(value))
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\r?\n/g, "<br />");

const statusTags = [
  ["mentioned", "是否提及"],
  ["sentiment", "情感标签"],
  ["status", "质量状态"],
  ["top3", "是否 Top3"],
  ["first", "是否首推"],
];

const metrics = [
  ["rank", "首次排名"],
  ["exposure", "可见性分"],
  ["quality", "质量分"],
  ["score", "综合总分"],
  ["sentimentScore", "情感分"],
  ["accuracy", "准确性分"],
  ["freshness", "时效性分"],
  ["count", "引用数"],
  ["accuracyCount", "准确性问题数"],
  ["freshnessCount", "时效性问题数"],
];

const tagType = (value) => {
  if (["是", "正面", "已评分"].includes(value)) return "success";
  if (["否", "负面"].includes(value)) return "danger";
  return "info";
};

const riskHint = computed(() => {
  const record = detail.record;
  if (!record) return "";
  return record.mentioned === "否" && record.answer?.includes(record.brand)
    ? "原文含品牌名，但原表标记为未提及，请结合原文复核。"
    : "";
});

const load = async () => {
  const id = ++requestId;
  detail.loading = true;
  detail.error = "";
  try {
    const response = await getReportReply(
      route.params.reportId,
      route.params.replyId,
    );
    if (id !== requestId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未找到回复明细。");
    }
    detail.record = response.data;
    detail.projectName =
      response.data.brand ||
      (typeof route.query.project === "string" ? route.query.project : "");
  } catch (reason) {
    if (id !== requestId) return;
    detail.record = null;
    detail.error = reason?.message || "回复详情加载失败，请重试。";
  } finally {
    if (id === requestId) detail.loading = false;
  }
};

const backToList = () => {
  const query = { ...route.query };
  delete query.project;
  router.push({
    name: "visibilityReplies",
    params: { reportId: route.params.reportId },
    query,
  });
};

onBeforeUnmount(() => {
  requestId++;
});

watch(
  () => [route.params.reportId, route.params.replyId],
  () => {
    detail.record = null;
    detail.projectName =
      typeof route.query.project === "string" ? route.query.project : "";
    load();
  },
  { immediate: true },
);
</script>

<style scoped>
.reply-detail {
  padding-bottom: 24px;
}

.detail-title-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.header-title {
  overflow-wrap: anywhere;
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 240px;
}

.detail-card .panel-head strong {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.panel-tag {
  color: #637897;
  font-size: 13px;
}

.question {
  margin: 0 0 10px;
  color: #1e293b;
  font-size: 18px;
  line-height: 1.5;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-bottom: 12px;
  color: #637897;
  font-size: 14px;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}

.metric-item {
  padding: 12px 14px;
  border-radius: 10px;
  background: #f5f8fd;
}

.metric-label {
  display: block;
  color: #637897;
  font-size: 13px;
}

.metric-value {
  display: block;
  margin-top: 6px;
  color: #1e293b;
  font-size: 18px;
  overflow-wrap: anywhere;
}

.answer-text {
  padding: 14px 16px;
  border-radius: 10px;
  background: #f8faff;
  font-size: 15px;
}

.rich-text {
  color: #334155;
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.rich-text strong {
  color: #1e293b;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.field-label {
  color: #637897;
  font-size: 14px;
  font-weight: 600;
}

.field-text {
  margin: 0;
  color: #334155;
  line-height: 1.8;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.sub-detail {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #e3ebf6;
}

.sub-detail summary {
  color: #3275ee;
  font-weight: 600;
  cursor: pointer;
  padding: 6px 0;
}

.share-link {
  display: inline-block;
  margin-top: 4px;
  color: #3275ee;
}

.empty-tip {
  margin: 60px 0;
  color: #637897;
  text-align: center;
}

.label-short {
  display: none;
}

@media (max-width: 600px) {
  .header-title {
    font-size: 20px;
  }

  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .metric-value {
    font-size: 16px;
  }

  .label-full {
    display: none;
  }

  .label-short {
    display: inline;
  }
}
</style>
