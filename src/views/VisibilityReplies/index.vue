<template>
  <div class="header-container">
    <h1 class="header-title">
      回复明细{{ list.brand ? " —— " + list.brand : "" }}
    </h1>
    <ElButton
      :icon="Back"
      @click="returnToReport"
    >
      返回诊断报告
    </ElButton>
  </div>
  <!-- AI 回复 -->
  <section class="module">
    <h2>
      <ElIcon><ChatLineSquare /></ElIcon>
      AI 回复
      <span v-if="list.result">共 {{ list.result.page_info.total }} 条</span>
    </h2>
    <div class="filters">
      <ElInput
        v-model="list.keyword"
        placeholder="搜索问句或回复 ID"
        clearable
        @input="search"
      />
      <ElSelect
        v-for="field in filters"
        :key="field.key"
        v-model="list.filters[field.key]"
        :placeholder="field.label"
        :aria-label="field.label"
        clearable
        @change="search"
      >
        <template
          v-if="field.key === 'platform'"
          #label="{ value }"
        >
          <AiPlatform
            :name="value"
            show-name
          />
        </template>
        <ElOption
          v-for="value in list.result?.options[field.key] || []"
          :key="value"
          :label="field.label + ' · ' + value"
          :value="value"
        >
          <AiPlatform
            v-if="field.key === 'platform'"
            :name="value"
            show-name
          />
          <template v-else>{{ field.label }} · {{ value }}</template>
        </ElOption>
      </ElSelect>
      <ElButton @click="reset">重置</ElButton>
    </div>
    <ErrorBar
      v-if="list.error"
      :message="list.error"
      @retry="load"
    />
    <ElTable
      v-else
      v-loading="list.loading"
      :data="list.result?.lists || []"
      row-key="id"
      empty-text="暂无回复数据"
    >
      <ElTableColumn
        label="提问词"
        min-width="235"
      >
        <template #default="{ row }">
          <small>
            Q{{ String(row.num).padStart(3, "0") }} · {{ row.intent }}
          </small>
          <div>{{ row.question }}</div>
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="平台 / 采样"
        min-width="158"
      >
        <template #default="{ row }">
          <AiPlatform :name="row.platform" /> 第 {{ row.sample }} 轮
        </template>
      </ElTableColumn>
      <ElTableColumn
        v-for="[key, label] in columns"
        :key="key"
        :label="label"
        min-width="95"
      >
        <template #default="{ row }">{{ display(row[key]) }}</template>
      </ElTableColumn>
      <ElTableColumn
        label="操作"
        width="98"
        fixed="right"
      >
        <template #default="{ row }">
          <ElButton
            link
            type="primary"
            @click="open(row)"
          >
            查看详情
          </ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
    <ElPagination
      v-model:current-page="list.page"
      :page-size="list.pageSize"
      :total="list.result?.page_info.total ?? 0"
      layout="total, prev, pager, next"
      :pager-count="5"
      @current-change="load"
    />
  </section>
</template>

<script setup>
import AiPlatform from "../../components/AiPlatform.vue";
import { onBeforeUnmount, reactive, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Back, ChatLineSquare } from "@element-plus/icons-vue";
import {
  ElButton,
  ElIcon,
  ElInput,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
} from "element-plus";
import { getReportReplies } from "../../apis/reports.js";
import ErrorBar from "../../components/ErrorBar.vue";

const route = useRoute();
const router = useRouter();
const returnToReport = () => {
  router.push({
    name: "visibilityReport",
    params: { reportId: route.params.reportId },
  });
};

// AI 回复
const list = reactive({
  brand: "",
  page: 1,
  pageSize: 10,
  keyword: "",
  filters: {},
  result: null,
  loading: false,
  error: "",
});
let requestId = 0;

const load = async () => {
  const id = ++requestId;
  list.loading = true;
  list.error = "";
  try {
    const response = await getReportReplies(route.params.reportId, {
      page: list.page,
      page_size: list.pageSize,
      keyword: list.keyword,
      ...list.filters,
    });
    if (id !== requestId) return;
    if (
      response?.code !== 200 ||
      !Array.isArray(response.data?.lists) ||
      !response.data.page_info
    ) {
      throw new Error(response?.message || "未获取到回复列表数据。");
    }
    list.result = response.data;
    list.brand = response.data.lists[0]?.brand || list.brand;
  } catch (reason) {
    if (id !== requestId) return;
    list.result = null;
    list.error = reason?.message || "回复列表加载失败，请重试。";
  } finally {
    if (id === requestId) list.loading = false;
  }
};

onBeforeUnmount(() => {
  requestId++;
});

const columns = [
  ["mentioned", "是否提及"],
  ["rank", "首次排名"],
  ["exposure", "可见性分"],
  ["sentiment", "情感标签"],
  ["quality", "质量分"],
  ["score", "综合总分"],
  ["count", "引用数"],
];
const filters = [
  ["platform", "平台"],
  ["intent", "意图"],
  ["sample", "采样轮次"],
  ["mentioned", "是否提及"],
  ["sentiment", "情感"],
  ["status", "质量状态"],
].map(([key, label]) => ({
  key,
  label,
}));
const display = (value) => (value === "" || value == null ? "—" : value);

// 清空筛选条件
const clearFilters = () => {
  list.keyword = "";
  list.filters = {};
};

// 回到第一页查询
const search = () => {
  list.page = 1;
  load();
};

// 重置筛选条件并查询
const reset = () => {
  clearFilters();
  search();
};

const open = (row) => {
  const query = { ...route.query };
  delete query.project;
  delete query.keyword;
  delete query.page;
  router.push({
    name: "visibilityReplyDetail",
    params: { reportId: route.params.reportId, replyId: row.id },
    query: {
      ...query,
      ...(list.keyword ? { keyword: list.keyword } : {}),
      ...(list.page > 1 ? { page: list.page } : {}),
      ...(list.brand ? { project: list.brand } : {}),
    },
  });
};

watch(
  () => route.fullPath,
  () => {
    list.result = null;
    list.brand = "";
    const { keyword } = route.query;
    list.keyword = typeof keyword === "string" ? keyword : "";
    list.filters = {};
    for (const field of filters) {
      const value = route.query[field.key];
      if (typeof value === "string" && value) {
        list.filters[field.key] = value;
      }
    }
    const page = Number(route.query.page);
    list.page = Number.isInteger(page) && page > 0 ? page : 1;
    load();
  },
  { immediate: true },
);
</script>

<style scoped>
.module {
  padding: 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eaf0f8;
  font-size: 18px;
}

h2 .el-icon {
  color: #3275ee;
}

h2 span {
  font-size: 14px;
  font-weight: 400;
  color: #637897;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.filters .el-input {
  width: 206px;
}

.filters .el-select {
  width: 158px;
}

small {
  font-size: 14px;
}

small {
  color: #637897;
}

.el-pagination {
  margin-top: 16px;
  overflow: auto;
  justify-content: flex-end;
}

/* 手机端：收窄卡片内边距，筛选控件占满整行 */
@media (max-width: 768px) {
  .module {
    padding: 14px;
  }

  .filters .el-input,
  .filters .el-select {
    width: 100%;
  }
}
</style>
