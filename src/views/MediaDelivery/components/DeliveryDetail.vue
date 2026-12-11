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
        >重试</ElButton
      >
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
        <ElTag
          :type="getArticleStatus(article.status)?.tagType || 'info'"
          round
        >
          {{ getArticleStatus(article.status)?.text || article.status || "—" }}
        </ElTag>
      </header>

      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-item__label">品牌</span>
          <span class="detail-item__value">{{
            article.brand_name || "—"
          }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">AI 累计引用</span>
          <span
            v-if="citation?.tracked"
            class="detail-item__value"
            >{{ citation.total }} 次</span
          >
          <span
            v-else
            class="detail-item__value cell-muted"
            >投放后统计</span
          >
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
            >投放后统计</span
          >
        </div>
        <div class="detail-item detail-item--wide">
          <span class="detail-item__label">投放平台</span>
          <span class="detail-item__value">{{
            article.delivery?.platforms?.join("、") || "尚未投放"
          }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-item__label">投放时间</span>
          <span class="detail-item__value">{{
            article.delivery?.time || "—"
          }}</span>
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
          选择投放媒体
        </h3>
        <ElCheckboxGroup
          v-model="platforms"
          class="platform-checks"
        >
          <ElCheckbox
            v-for="name in platformOptions"
            :key="name"
            :value="name"
          >
            {{ name }}
          </ElCheckbox>
        </ElCheckboxGroup>
        <p
          v-if="!platformOptions.length"
          class="block-hint"
        >
          暂无可选投放平台，请重试。
        </p>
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
            label="被提及"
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
          :disabled="!platforms.length"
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
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElCheckbox,
  ElCheckboxGroup,
  ElIcon,
  ElMessage,
  ElMessageBox,
  ElTable,
  ElTableColumn,
  ElTag,
} from "element-plus";
import {
  Document,
  Promotion,
  TrendCharts,
  WarningFilled,
} from "@element-plus/icons-vue";
import {
  getArticleCitationStats,
  getArticleDetail,
  getDeliveryPlatforms,
  publishArticle,
} from "../../../apis/content.js";
import { platformColor } from "../../../utils/platformTheme.js";

/** 文章状态映射：接口返回的中文状态 → 标签配色。 */
const ARTICLE_STATUS_MAP = {
  草稿: { text: "草稿", tagType: "info" },
  审核通过: { text: "审核通过", tagType: "success" },
  审核未通过: { text: "审核未通过", tagType: "danger" },
  已投放: { text: "已投放", tagType: "primary" },
};

/**
 * 读取文章状态展示信息，未命中时返回 null。
 * @param {string} value 接口返回的文章状态。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
const getArticleStatus = (value) => ARTICLE_STATUS_MAP[value] || null;

const props = defineProps({
  /** 当前查看的文章 ID。 */
  articleId: { type: String, required: true },
});

const emit = defineEmits(["back"]);

const router = useRouter();
const article = ref(null);
const citation = ref(null);
const platformOptions = ref([]);
const platforms = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
/** 请求序号，连续切换文章时只有最后一次结果可以更新界面。 */
let requestId = 0;

/** 只有审核通过的文章可以选择投放媒体。 */
const canDeliver = computed(() => article.value?.status === "审核通过");

/**
 * 依次读取文章详情、引用统计与可选投放平台。
 * @returns {Promise<void>} 无返回值。
 */
const load = () => {
  requestId += 1;
  const currentRequestId = requestId;
  loading.value = true;
  error.value = "";
  platforms.value = [];
  return Promise.all([
    getArticleDetail({ article_id: props.articleId }),
    getArticleCitationStats({ article_id: props.articleId }),
    getDeliveryPlatforms(),
  ])
    .then(([detailRes, citationRes, platformRes]) => {
      if (currentRequestId !== requestId) return;
      const failed = [detailRes, citationRes, platformRes].find(
        (res) => res.code !== 200,
      );
      if (failed) throw new Error(failed.message || "文章读取失败，请重试。");
      if (!detailRes.data) throw new Error("未找到该文章，可能已被删除。");
      article.value = detailRes.data;
      citation.value = citationRes.data;
      platformOptions.value = platformRes.data?.lists || [];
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
 * 确认投放，成功后重新拉取引用统计。
 * @returns {Promise<void>} 无返回值。
 */
const handlePublish = () => {
  if (saving.value || !platforms.value.length) return;
  const chosen = [...platforms.value];
  const currentRequestId = requestId;
  saving.value = true;
  return ElMessageBox.confirm(
    `确认将文章投放至${chosen.join("、")}吗？投放后不可撤回。`,
    "确认投放",
    {
      confirmButtonText: "确认投放",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(() =>
      publishArticle({ article_id: props.articleId, platforms: chosen }),
    )
    .then((resData) => {
      if (resData.code !== 200)
        throw new Error(resData.message || "投放失败，请重试。");
      if (currentRequestId !== requestId) return null;
      article.value = resData.data;
      platforms.value = [];
      ElMessage.success("投放完成，正在统计 AI 引用情况。");
      return getArticleCitationStats({ article_id: props.articleId }).then(
        (statsRes) => {
          if (currentRequestId === requestId && statsRes.code === 200)
            citation.value = statsRes.data;
        },
      );
    })
    .catch((cause) => {
      if (cause === "cancel" || cause === "close") return;
      ElMessage.error(cause.message || "投放失败，请重试。");
    })
    .finally(() => {
      saving.value = false;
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

watch(() => props.articleId, load, { immediate: true });

onBeforeUnmount(() => {
  requestId += 1;
});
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
  background: #fff;
}

.detail-item--wide {
  grid-column: span 2;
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
}

.platform-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
}

.cite-table :deep(.el-table__header th) {
  background: #f7f9ff;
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
  color: #1e3a8a;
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

  .detail-item--wide {
    grid-column: auto;
  }
}
</style>
