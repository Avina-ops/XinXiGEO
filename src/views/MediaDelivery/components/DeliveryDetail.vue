<template>
  <div
    v-loading="loading"
    class="delivery-detail"
  >
    <p
      v-if="error"
      class="error-bar"
      role="alert"
    >
      <ElIcon>
        <WarningFilled />
      </ElIcon>
      <span>{{ error }}</span>
      <ElButton
        link
        type="primary"
        @click="load"
      >
        重试
      </ElButton>
    </p>

    <article
      v-if="article"
      class="list-container delivery-card"
    >
      <header class="card-head">
        <span class="card-title">
          <ElIcon class="card-title__icon">
            <Document />
          </ElIcon>
          <strong>{{ article.title }}</strong>
        </span>
        <span class="card-tags">
          <ElTag
            :type="getArticleStatus(article.status)?.tagType || 'info'"
            round
          >
            {{
              getArticleStatus(article.status)?.text || article.status || "—"
            }}
          </ElTag>
          <ElTag
            :type="getStage(article.delivery_stage).tagType"
            effect="plain"
            round
          >
            {{ getStage(article.delivery_stage).text }}
          </ElTag>
        </span>
      </header>

      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-item__label">品牌</span>
          <span class="detail-item__value">
            {{ article.brand_name || "—" }}
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">AI 累计引用</span>
          <span
            v-if="citation?.tracked"
            class="detail-item__value"
          >
            {{ citation.total }} 次
          </span>
          <span
            v-else
            class="detail-item__value cell-muted"
          >
            投放后统计
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">覆盖平台</span>
          <span
            v-if="citation?.tracked"
            class="detail-item__value"
            >{{ citation.platforms.length }} 个</span
          >
          <span
            v-else
            class="detail-item__value cell-muted"
          >
            投放后统计
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">投放时间</span>
          <span class="detail-item__value">
            {{ article.delivery?.time || "—" }}
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">链接回填</span>
          <span class="detail-item__value">
            <template v-if="channels.length">
              {{ filledCount }} / {{ channels.length }} 个渠道
            </template>
            <span
              v-else
              class="cell-muted"
            >
              尚未投放
            </span>
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">渠道命中</span>
          <span class="detail-item__value">
            <template v-if="hitTotal !== null">{{ hitTotal }} 次</template>
            <span
              v-else
              class="cell-muted"
              >回填链接后统计</span
            >
          </span>
        </div>
        <div class="detail-item detail-item--full">
          <span class="detail-item__label">投放渠道</span>
          <span class="detail-item__value">
            {{ channelNames || "尚未投放" }}
          </span>
        </div>
      </div>

      <section
        v-if="canDeliver"
        class="block"
      >
        <h3 class="block-title">
          <ElIcon>
            <Promotion />
          </ElIcon>
          选择投放渠道
        </h3>
        <div
          v-for="group in channelGroups"
          :key="group.code"
          class="channel-group"
        >
          <p class="channel-group__title">{{ group.label }}</p>
          <p
            v-if="group.hint"
            class="channel-group__hint"
          >
            {{ group.hint }}
          </p>
          <ElCheckboxGroup
            v-model="selectedCodes"
            class="channel-options"
          >
            <ElCheckbox
              v-for="channel in group.channels"
              :key="channel.code"
              :value="channel.code"
            >
              {{ channel.name }}
              <span
                v-if="channelHint(channel)"
                class="channel-option__hits"
              >
                {{ channelHint(channel) }}
              </span>
            </ElCheckbox>
          </ElCheckboxGroup>
        </div>
        <p
          v-if="!channelGroups.length"
          class="block-hint"
        >
          暂无可选投放渠道，请重试。
        </p>
        <p
          v-else
          class="block-hint"
        >
          命中数为「该渠道在历史监测中被引用的次数 /
          采样次数」，无标注表示暂无实测数据。
        </p>
      </section>

      <section
        v-if="channels.length"
        class="block"
      >
        <h3 class="block-title">
          <ElIcon>
            <Link />
          </ElIcon>
          发布链接
        </h3>
        <p class="block-hint">
          回填后作为 AI 引用追踪的精确匹配依据，链接填错可随时更正。
        </p>
        <ul class="url-list">
          <li
            v-for="channel in channels"
            :key="channel.channel_code"
            class="url-row"
          >
            <div class="url-row__head">
              <span class="url-row__name">{{ channel.channel_name }}</span>
              <ElTag
                :type="channel.published_url ? 'success' : 'info'"
                size="small"
                round
              >
                {{ channel.published_url ? "已回填" : "待回填" }}
              </ElTag>
              <span
                v-if="channel.citation_hits !== null"
                class="url-row__hits"
                >命中 {{ channel.citation_hits }} 次</span
              >
            </div>
            <div class="url-row__body">
              <ElInput
                v-model="urlDrafts[channel.channel_code]"
                placeholder="https://"
                clearable
                @keyup.enter="handleSaveUrl(channel)"
              />
              <ElButton
                type="primary"
                :loading="savingCode === channel.channel_code"
                :disabled="Boolean(savingCode)"
                @click="handleSaveUrl(channel)"
                >保存</ElButton
              >
              <ElLink
                v-if="channel.published_url"
                :href="channel.published_url"
                target="_blank"
                rel="noopener noreferrer"
                type="primary"
              >
                打开
              </ElLink>
            </div>
            <p
              v-if="urlErrors[channel.channel_code]"
              class="url-row__error"
            >
              {{ urlErrors[channel.channel_code] }}
            </p>
            <p
              v-else-if="channel.published_at"
              class="url-row__time"
            >
              最近回填于 {{ channel.published_at }}
            </p>
          </li>
        </ul>
      </section>

      <section
        v-if="citation?.tracked"
        class="block block--last"
      >
        <h3 class="block-title">
          <ElIcon>
            <TrendCharts />
          </ElIcon>
          平台引用情况
        </h3>
        <ElTable
          :data="citation.platforms"
          size="small"
          class="cite-table"
          row-key="platform"
        >
          <ElTableColumn
            label="平台"
            min-width="140"
          >
            <template #default="{ row }">
              <span
                class="cite-platform"
                :style="{ '--platform-color': platformColor(row.platform) }"
              >
                <i></i>{{ row.platform }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="被引用"
            width="110"
            align="center"
          >
            <template #default="{ row }"
              ><span class="cite-strong">{{ row.citations }}</span> 次</template
            >
          </ElTableColumn>
          <ElTableColumn
            label="提及次数"
            width="110"
            align="center"
          >
            <template #default="{ row }">{{ row.mentions }} 次</template>
          </ElTableColumn>
          <ElTableColumn
            prop="lastAt"
            label="最近引用"
            width="120"
            align="center"
          />
        </ElTable>
      </section>

      <footer class="card-actions">
        <ElButton @click="emit('back')">返回投放列表</ElButton>
        <ElButton
          v-if="canDeliver"
          type="primary"
          :loading="saving"
          :disabled="!selectedCodes.length"
          @click="handlePublish"
        >
          确认投放
        </ElButton>
        <ElButton
          v-else
          type="primary"
          @click="openArticle"
          >查看文章</ElButton
        >
      </footer>
    </article>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElCheckbox,
  ElCheckboxGroup,
  ElIcon,
  ElInput,
  ElLink,
  ElMessage,
  ElMessageBox,
  ElTable,
  ElTableColumn,
  ElTag,
} from "element-plus";
import {
  Document,
  Link,
  Promotion,
  TrendCharts,
  WarningFilled,
} from "@element-plus/icons-vue";
import {
  getArticleCitationStats,
  getArticleDetail,
  getDeliveryChannels,
  publishArticle,
  updateDeliveryUrl,
} from "../../../apis/content.js";
import { platformColor } from "../../../utils/platformTheme.js";
import { checkPublishedUrl } from "../../../utils/publishedUrl.js";

/** 文章状态映射：接口返回的中文状态 → 标签配色。 */
const ARTICLE_STATUS_MAP = {
  草稿: { text: "草稿", tagType: "info" },
  审核通过: { text: "审核通过", tagType: "success" },
  审核未通过: { text: "审核未通过", tagType: "danger" },
  已投放: { text: "已投放", tagType: "primary" },
};

/** 投放阶段映射，阶段由接口按渠道链接回填情况给出。 */
const DELIVERY_STAGE_MAP = {
  pending: { text: "待投放", tagType: "info" },
  delivering: { text: "投放中", tagType: "warning" },
  published: { text: "已发布", tagType: "success" },
};

/**
 * 读取文章状态展示信息，未命中时返回 null。
 * @param {string} value 接口返回的文章状态。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
const getArticleStatus = (value) => ARTICLE_STATUS_MAP[value] || null;

/**
 * 读取投放阶段展示信息，未命中按待投放处理。
 * @param {string} value 接口返回的投放阶段。
 * @returns {{text: string, tagType: string}} 阶段文案与标签配色。
 */
const getStage = (value) =>
  DELIVERY_STAGE_MAP[value] || DELIVERY_STAGE_MAP.pending;

/**
 * 生成渠道的实测命中提示，暂无实测数据时返回空字符串。
 * @param {Object} channel 渠道字典项。
 * @returns {string} 命中提示文案。
 */
const channelHint = (channel) => {
  const hits = channel?.monitor_hits;
  const samples = channel?.samples;
  if (hits === null || hits === undefined) return "";
  if (!samples) return `${hits} 次`;
  return `${hits}/${samples}`;
};

const props = defineProps({
  /** 当前查看的文章 ID。 */
  articleId: { type: String, required: true },
});

const emit = defineEmits(["back"]);

const router = useRouter();
const article = ref(null);
const citation = ref(null);
const channelGroups = ref([]);
const selectedCodes = ref([]);
const urlDrafts = reactive({});
const urlErrors = reactive({});
const savingCode = ref("");
const loading = ref(false);
const saving = ref(false);
const error = ref("");
/** 请求序号，连续切换文章时只有最后一次结果可以更新界面。 */
let requestId = 0;

/** 只有审核通过的文章可以选择投放渠道。 */
const canDeliver = computed(() => article.value?.status === "审核通过");

/** 当前文章的投放渠道。 */
const channels = computed(() => article.value?.delivery?.channels || []);

/** 已回填链接的渠道数量。 */
const filledCount = computed(() => article.value?.delivery?.filled_count || 0);

/** 投放渠道名称，用于概览展示。 */
const channelNames = computed(() =>
  channels.value.map((item) => item.channel_name).join("、"),
);

/** 各渠道命中次数合计，全部渠道都未回填链接时为 null。 */
const hitTotal = computed(() => {
  const hits = channels.value
    .map((item) => item.citation_hits)
    .filter((item) => item !== null && item !== undefined);
  if (!hits.length) return null;
  return hits.reduce((sum, item) => sum + item, 0);
});

/**
 * 用文章数据重置链接输入框与字段错误。
 * @param {Object|null} row 文章对象。
 * @returns {void}
 */
const syncDrafts = (row) => {
  Object.keys(urlDrafts).forEach((key) => delete urlDrafts[key]);
  Object.keys(urlErrors).forEach((key) => delete urlErrors[key]);
  (row?.delivery?.channels || []).forEach((item) => {
    urlDrafts[item.channel_code] = item.published_url || "";
  });
};

/**
 * 依次读取文章详情、引用统计与可选投放渠道。
 * @returns {Promise<void>} 无返回值。
 */
const load = () => {
  requestId += 1;
  const currentRequestId = requestId;
  loading.value = true;
  error.value = "";
  selectedCodes.value = [];
  return Promise.all([
    getArticleDetail({ article_id: props.articleId }),
    getArticleCitationStats({ article_id: props.articleId }),
    getDeliveryChannels(),
  ])
    .then(([detailRes, citationRes, channelRes]) => {
      if (currentRequestId !== requestId) return;
      const failed = [detailRes, citationRes, channelRes].find(
        (res) => res.code !== 200,
      );
      if (failed) throw new Error(failed.message || "文章读取失败，请重试。");
      if (!detailRes.data) throw new Error("未找到该文章，可能已被删除。");
      article.value = detailRes.data;
      citation.value = citationRes.data;
      channelGroups.value = channelRes.data?.groups || [];
      syncDrafts(detailRes.data);
    })
    .catch((cause) => {
      if (currentRequestId === requestId)
        error.value = cause.message || "文章读取失败，请重试。";
    })
    .finally(() => {
      if (currentRequestId === requestId) loading.value = false;
    });
};

/**
 * 确认投放，成功后清空已选渠道并重新拉取引用统计。
 * @returns {Promise<void>} 无返回值。
 */
const handlePublish = () => {
  if (saving.value || !selectedCodes.value.length) return;
  const articleId = props.articleId;
  const chosen = [...selectedCodes.value];
  const currentRequestId = requestId;
  saving.value = true;
  return ElMessageBox.confirm(
    `确认把文章投放至 ${chosen.length} 个渠道吗？投放后渠道不可撤回，链接可随时回填。`,
    "确认投放",
    {
      confirmButtonText: "确认投放",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(() => {
      if (currentRequestId !== requestId) return;
      return publishArticle({
        article_id: articleId,
        channels: chosen.map((code) => ({ channel_code: code })),
      });
    })
    .then((resData) => {
      if (currentRequestId !== requestId) return;
      if (resData.code !== 200)
        throw new Error(resData.message || "投放失败，请重试。");
      article.value = resData.data;
      selectedCodes.value = [];
      syncDrafts(resData.data);
      ElMessage.success("投放完成，请回填各渠道的发布链接。");
      return getArticleCitationStats({ article_id: props.articleId }).then(
        (statsRes) => {
          if (currentRequestId === requestId && statsRes.code === 200)
            citation.value = statsRes.data;
        },
      );
    })
    .catch((cause) => {
      if (currentRequestId !== requestId) return;
      if (cause === "cancel" || cause === "close") return;
      ElMessage.error(cause.message || "投放失败，请重试。");
    })
    .finally(() => {
      saving.value = false;
    });
};

/**
 * 保存单个渠道的发布链接，失败信息显示在该渠道下方。
 * @param {Object} channel 渠道对象。
 * @returns {Promise<void>} 无返回值。
 */
const handleSaveUrl = (channel) => {
  const code = channel.channel_code;
  if (savingCode.value) return;
  const value = String(urlDrafts[code] || "").trim();
  const reason = checkPublishedUrl(value);
  if (reason) {
    urlErrors[code] = reason;
    return;
  }
  delete urlErrors[code];
  const currentRequestId = requestId;
  savingCode.value = code;
  return updateDeliveryUrl({
    article_id: props.articleId,
    channel_code: code,
    published_url: value,
  })
    .then((resData) => {
      if (resData.code !== 200)
        throw new Error(resData.message || "链接保存失败，请重试。");
      if (currentRequestId !== requestId) return;
      article.value = resData.data;
      if (urlDrafts[code].trim() === value) urlDrafts[code] = value;
      ElMessage.success("发布链接已保存。");
    })
    .catch((cause) => {
      if (currentRequestId !== requestId) return;
      urlErrors[code] = cause.message || "链接保存失败，请重试。";
    })
    .finally(() => {
      savingCode.value = "";
    });
};

/**
 * 跳转到内容生产中的文章详情。
 * @returns {void}
 */
const openArticle = () => {
  router.push({
    path: "/content-production",
    query: { article: props.articleId },
  });
};

onBeforeUnmount(() => {
  requestId += 1;
});

watch(() => props.articleId, load, { immediate: true });
</script>

<style scoped>
.delivery-detail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  min-height: 160px;
}

.delivery-card {
  display: flex;
  flex-direction: column;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.card-title {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
}

.card-title strong {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.card-title__icon {
  flex: 0 0 auto;
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
}

.card-tags {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  margin-top: 16px;
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: var(--el-border-color-lighter);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 14px;
  background: var(--el-bg-color);
}

.detail-item--full {
  grid-column: 1 / -1;
}

.detail-item__label {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 18px;
}

.detail-item__value {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  line-height: 20px;
  overflow-wrap: anywhere;
}

.cell-muted {
  color: var(--geo-text-sub);
}

.block {
  padding: 16px 0 14px;
  border-bottom: 1px dashed var(--el-border-color-lighter);
}

.block--last {
  padding-bottom: 4px;
  border-bottom: none;
}

.block-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 10px;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.block-title .el-icon {
  color: var(--el-text-color-secondary);
}

.block-hint {
  margin: 8px 0 0;
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
  line-height: 20px;
}

.channel-group + .channel-group {
  margin-top: 12px;
}

.channel-group__title {
  margin: 0;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 500;
}

.channel-group__hint {
  margin: 2px 0 0;
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.channel-options {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin-top: 4px;
}

.channel-options :deep(.el-checkbox) {
  height: 28px;
  margin-right: 0;
}

.channel-option__hits {
  margin-left: 4px;
  color: var(--geo-text-sub);
  font-size: 12px;
}

.url-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.url-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.url-row__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.url-row__name {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 500;
}

.url-row__hits {
  color: var(--geo-text-sub);
  font-size: 12px;
}

.url-row__body {
  display: flex;
  align-items: center;
  gap: 8px;
}

.url-row__body .el-input {
  flex: 1 1 auto;
  min-width: 0;
}

.url-row__error {
  margin: 0;
  color: var(--el-color-danger);
  font-size: 12px;
}

.url-row__time {
  margin: 0;
  color: var(--geo-text-sub);
  font-size: 12px;
}

.cite-table :deep(.el-table__header th) {
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-weight: 500;
}

.cite-platform {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border: 1px solid var(--platform-color);
  border-radius: 10px;
  color: var(--platform-color);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 20px;
}

.cite-platform i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--platform-color);
}

.cite-strong {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

@media (max-width: 900px) {
  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
