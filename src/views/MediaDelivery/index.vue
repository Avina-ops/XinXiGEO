<template>
  <section class="delivery-page">
    <div class="header-container">
      <div class="header-brand">
        <h1 class="header-title">内容发布</h1>
        <p class="header-desc">
          {{
            isDetail
              ? "确认投放媒体，并查看文章在各 AI 平台的引用情况。"
              : "查看审核通过的文章并创建投放，可按文章标题和投放状态筛选。"
          }}
        </p>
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
          <ElFormItem label="投放状态">
            <ElSelect
              v-model="filters.status"
              placeholder="全部状态"
              clearable
              @change="handleSearch"
            >
              <ElOption
                v-for="item in DELIVERY_STATUS_OPTIONS"
                :key="item.value"
                :label="item.text"
                :value="item.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem>
            <ElButton
              type="primary"
              :loading="listLoading"
              @click="handleSearch"
              >查询</ElButton
            >
            <ElButton
              :disabled="listLoading"
              @click="handleReset"
              >重置</ElButton
            >
          </ElFormItem>
        </ElForm>
      </div>

      <p
        v-if="listError"
        class="error-bar"
        role="alert"
      >
        <ElIcon>
          <WarningFilled />
        </ElIcon>
        <span>{{ listError }}</span>
        <ElButton
          link
          type="primary"
          @click="loadArticles"
          >重试</ElButton
        >
      </p>

      <div
        v-loading="listLoading"
        class="list-container"
      >
        <ElTable
          :data="articles"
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
                <span
                  >{{ row.brand_name || "—" }} ·
                  {{ row.create_at || "暂无生成时间" }}</span
                >
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="状态"
            width="110"
            align="center"
          >
            <template #default="{ row }">
              <ElTag
                :type="getArticleStatus(row.status)?.tagType || 'info'"
                size="small"
                round
              >
                {{ getArticleStatus(row.status)?.text || row.status || "—" }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="投放平台"
            min-width="180"
            align="center"
          >
            <template #default="{ row }">
              <span v-if="row.delivery?.platforms?.length">{{
                row.delivery.platforms.join("、")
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
              <span :class="{ 'cell-muted': !row.delivery?.time }">{{
                row.delivery?.time || "—"
              }}</span>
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
                {{ row.status === "已投放" ? "查看记录" : "选择媒体" }}
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>

        <div class="pagination-wrapper">
          <ElPagination
            v-model:current-page="pageInfo.page"
            v-model:page-size="pageInfo.page_size"
            :total="pageInfo.total"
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
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElIcon,
  ElInput,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Back, WarningFilled } from "@element-plus/icons-vue";
import DeliveryDetail from "./components/DeliveryDetail.vue";
import { getArticleList } from "../../apis/content.js";

/** 文章状态映射：接口返回的中文状态 → 标签配色。 */
const ARTICLE_STATUS_MAP = {
  草稿: { text: "草稿", tagType: "info" },
  审核通过: { text: "审核通过", tagType: "success" },
  审核未通过: { text: "审核未通过", tagType: "danger" },
  已投放: { text: "已投放", tagType: "primary" },
};

/** 媒体投放列表可筛选的文章状态。 */
const DELIVERY_STATUS_OPTIONS = [
  { value: "审核通过", text: "待投放" },
  { value: "已投放", text: "已投放" },
];

/**
 * 读取文章状态展示信息，未命中时返回 null。
 * @param {string} value 接口返回的文章状态。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
const getArticleStatus = (value) => ARTICLE_STATUS_MAP[value] || null;

const route = useRoute();
const router = useRouter();

const articles = ref([]);
const listLoading = ref(false);
const listError = ref("");
const filters = reactive({ keyword: "", status: "" });
const pageInfo = reactive({ page: 1, page_size: 10, total: 0 });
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
  return (pageInfo.page - 1) * pageInfo.page_size + index + 1;
};

/**
 * 组装列表查询参数，空筛选项不传给接口。
 * @returns {Object} 查询参数。
 */
const buildParams = () => {
  const params = {
    delivery_only: true,
    page: pageInfo.page,
    page_size: pageInfo.page_size,
  };
  const keyword = filters.keyword.trim();
  if (keyword) params.keyword = keyword;
  if (filters.status) params.status = filters.status;
  return params;
};

/**
 * 查询可投放文章列表。
 * @returns {Promise<void>} 无返回值。
 */
const loadArticles = () => {
  requestId += 1;
  const currentRequestId = requestId;
  listLoading.value = true;
  listError.value = "";
  return getArticleList(buildParams())
    .then((resData) => {
      if (currentRequestId !== requestId) return;
      if (resData.code !== 200) {
        listError.value = resData.message || "文章加载失败，请重试。";
        return;
      }
      const { lists = [], page_info = {} } = resData.data || {};
      articles.value = lists;
      pageInfo.page = page_info.page || pageInfo.page;
      pageInfo.page_size = page_info.page_size || pageInfo.page_size;
      pageInfo.total = page_info.total ?? 0;
    })
    .catch(() => {
      if (currentRequestId === requestId)
        listError.value = "文章加载失败，请重试。";
    })
    .finally(() => {
      if (currentRequestId === requestId) listLoading.value = false;
    });
};

/**
 * 按当前筛选条件重新查询，并回到第一页。
 * @returns {void}
 */
const handleSearch = () => {
  pageInfo.page = 1;
  loadArticles();
};

/**
 * 清空筛选条件后重新查询。
 * @returns {void}
 */
const handleReset = () => {
  filters.keyword = "";
  filters.status = "";
  pageInfo.page = 1;
  loadArticles();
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

onMounted(() => {
  if (!isDetail.value) loadArticles();
});

// 从详情返回列表时重新查询，避免展示过期数据。
watch(
  () => route.query.article,
  (value) => {
    if (!value) loadArticles();
  },
);

onBeforeUnmount(() => {
  requestId += 1;
});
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

.cell-article span {
  color: var(--geo-text-sub);
  font-size: var(--geo-font-size-base);
}

.cell-strong {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.cell-muted {
  color: var(--geo-text-sub);
}
</style>
