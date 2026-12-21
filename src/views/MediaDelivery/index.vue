<template>
  <section class="delivery-page">
    <div class="header-container">
      <div class="header-brand">
        <h1 class="header-title">内容发布</h1>
      </div>
      <div class="header-actions">
        <ElButton
          v-if="isDetail"
          :icon="Back"
          @click="backToList"
        >
          返回投放列表
        </ElButton>
      </div>
    </div>

    <DeliveryDetail
      v-if="isDetail"
      :article-id="articleId"
      @back="backToList"
    />

    <template v-else>
      <div class="search-container">
        <ElForm
          :inline="true"
          :model="filters"
          @submit.prevent
        >
          <ElFormItem label="文章标题">
            <ElInput
              v-model="filters.keyword"
              placeholder="文章标题或品牌名称"
              clearable
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            />
          </ElFormItem>
          <ElFormItem label="投放阶段">
            <ElSelect
              v-model="filters.stage"
              placeholder="全部阶段"
              clearable
              @change="handleSearch"
            >
              <ElOption
                v-for="item in DELIVERY_STAGE_OPTIONS"
                :key="item.value"
                :label="item.text"
                :value="item.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem>
            <ElButton
              type="primary"
              :loading="articleList.loading"
              @click="handleSearch"
              >查询</ElButton
            >
            <ElButton
              :disabled="articleList.loading"
              @click="handleReset"
              >重置</ElButton
            >
          </ElFormItem>
        </ElForm>
      </div>

      <ErrorBar
        v-if="articleList.error"
        :message="articleList.error"
        @retry="loadArticles"
      />

      <div
        v-loading="articleList.loading"
        class="list-container"
      >
        <ElTable
          :data="articleList.lists"
          row-key="article_id"
          empty-text="暂无可投放文章，请先在内容生产中完成审核。"
        >
          <ElTableColumn
            label="序号"
            type="index"
            width="60"
            align="center"
            :index="serialNumber"
          />
          <ElTableColumn
            label="文章"
            min-width="260"
          >
            <template #default="{ row }">
              <div class="cell-article">
                <strong>{{ row.title }}</strong>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="投放阶段"
            width="150"
            align="center"
          >
            <template #default="{ row }">
              <div class="cell-stage">
                <ElTag
                  :type="getStage(row.delivery_stage).tagType"
                  size="small"
                  round
                >
                  {{ getStage(row.delivery_stage).text }}
                </ElTag>
                <span
                  v-if="row.delivery?.channels?.length"
                  class="cell-stage__hint"
                  >{{ row.delivery.filled_count }} /
                  {{ row.delivery.channels.length }} 已回填</span
                >
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="投放渠道"
            min-width="180"
            align="center"
          >
            <template #default="{ row }">
              <span v-if="row.delivery?.channels?.length">{{
                channelNames(row)
              }}</span>
              <span
                v-else
                class="cell-muted"
                >未投放</span
              >
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="投放时间"
            width="180"
            align="center"
          >
            <template #default="{ row }">
              <span :class="{ 'cell-muted': !row.delivery?.time }">
                {{
                  row.delivery?.time ? formatListDate(row.delivery.time) : "—"
                }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="AI 引用"
            width="100"
            align="center"
          >
            <template #default="{ row }">
              <template v-if="row.citation?.tracked">
                <strong class="cell-strong">{{ row.citation.total }}</strong> 次
              </template>
              <span
                v-else
                class="cell-muted"
                >—</span
              >
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="操作"
            width="120"
            align="center"
            fixed="right"
          >
            <template #default="{ row }">
              <ElButton
                link
                type="primary"
                @click="openDetail(row)"
              >
                {{ actionText(row) }}
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>

        <div class="pagination-wrapper">
          <ElPagination
            v-model:current-page="articleList.page"
            v-model:page-size="articleList.page_size"
            :total="articleList.total"
            :page-sizes="[10, 20, 50]"
            background
            layout="total, sizes, prev, pager, next"
            @change="loadArticles"
          />
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Back } from "@element-plus/icons-vue";
import ErrorBar from "../../components/ErrorBar.vue";
import DeliveryDetail from "./components/DeliveryDetail.vue";
import { getArticleList } from "../../apis/content.js";
import { formatListDate } from "../../utils/dateFormat.js";

/** 投放阶段映射，阶段由接口按渠道链接回填情况给出。 */
const DELIVERY_STAGE_MAP = {
  pending: { text: "待投放", tagType: "info" },
  delivering: { text: "投放中", tagType: "warning" },
  published: { text: "已发布", tagType: "success" },
};

/** 可筛选的投放阶段。 */
const DELIVERY_STAGE_OPTIONS = [
  { value: "pending", text: "待投放" },
  { value: "delivering", text: "投放中" },
  { value: "published", text: "已发布" },
];

/** 操作入口文案，按投放阶段给出下一步动作。 */
const ACTION_TEXT_MAP = {
  pending: "选择渠道",
  delivering: "回填链接",
  published: "查看记录",
};

/**
 * 读取投放阶段展示信息，未命中按待投放处理。
 * @param {string} value 接口返回的投放阶段。
 * @returns {{text: string, tagType: string}} 阶段文案与标签配色。
 */
const getStage = (value) =>
  DELIVERY_STAGE_MAP[value] || DELIVERY_STAGE_MAP.pending;

/**
 * 读取当前行可执行的操作文案。
 * @param {Object} row 文章记录。
 * @returns {string} 操作文案。
 */
const actionText = (row) => ACTION_TEXT_MAP[row.delivery_stage] || "查看记录";

/**
 * 拼接投放渠道名称。
 * @param {Object} row 文章记录。
 * @returns {string} 渠道名称，多个渠道以顿号分隔。
 */
const channelNames = (row) =>
  (row.delivery?.channels || []).map((item) => item.channel_name).join("、");

const route = useRoute();
const router = useRouter();

// 文章列表及分页状态
const articleList = reactive({
  lists: [],
  loading: false,
  error: "",
  page: 1,
  page_size: 10,
  total: 0,
});
const filters = reactive({ keyword: "", stage: "" });
/** 请求序号，连续查询时只有最后一次结果可以更新列表。 */
let requestId = 0;

const articleId = computed(() => String(route.query.article || ""));
const isDetail = computed(() => Boolean(articleId.value));

/**
 * 表格序号按当前分页连续编号。
 * @param {number} index 行下标。
 * @returns {number} 序号。
 */
const serialNumber = (index) => {
  return (articleList.page - 1) * articleList.page_size + index + 1;
};

/**
 * 组装列表查询参数，空筛选项不传给接口。
 * @returns {Object} 查询参数。
 */
const buildParams = () => {
  const params = {
    delivery_only: true,
    page: articleList.page,
    page_size: articleList.page_size,
  };
  const keyword = filters.keyword.trim();
  if (keyword) params.keyword = keyword;
  if (filters.stage) params.stage = filters.stage;
  return params;
};

/**
 * 查询可投放文章列表。
 */
const loadArticles = () => {
  const currentRequestId = ++requestId;
  articleList.loading = true;
  articleList.error = "";
  getArticleList(buildParams())
    .then((response) => {
      if (currentRequestId !== requestId) return;
      if (response.code === 200) {
        articleList.lists = response.data.lists;
        Object.assign(articleList, response.data.page_info);
      }
    })
    .catch(() => {
      if (currentRequestId === requestId)
        articleList.error = "文章加载失败，请重试。";
    })
    .finally(() => {
      if (currentRequestId === requestId) articleList.loading = false;
    });
};

/**
 * 按当前筛选条件重新查询，并回到第一页。
 * @returns {void}
 */
const handleSearch = () => {
  articleList.page = 1;
  loadArticles();
};

/**
 * 清空筛选条件后重新查询。
 * @returns {void}
 */
const handleReset = () => {
  filters.keyword = "";
  filters.stage = "";
  handleSearch();
};

/**
 * 打开某篇文章的投放详情，地址中带上文章 ID 便于刷新和分享。
 * @param {Object} row 文章记录。
 * @returns {void}
 */
const openDetail = (row) => {
  router.push({ path: "/media-delivery", query: { article: row.article_id } });
};

/**
 * 返回投放列表。
 * @returns {void}
 */
const backToList = () => {
  router.push({ path: "/media-delivery" });
};

onBeforeUnmount(() => {
  requestId += 1;
});

// 从详情返回列表时重新查询，避免展示过期数据。
watch(
  articleId,
  (value) => {
    if (!value) loadArticles();
  },
  { immediate: true },
);
</script>

<style scoped>
.delivery-page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.delivery-page .header-container {
  margin-bottom: 0;
}

.header-brand {
  min-width: 0;
}

.cell-article {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.cell-article strong {
  color: var(--el-text-color-primary);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.cell-strong {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.cell-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.cell-stage__hint {
  color: var(--geo-text-sub);
  font-size: 12px;
}

.cell-muted {
  color: var(--geo-text-sub);
}
</style>
