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
      empty-text="没有匹配的回复，请调整筛选条件"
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
    <!-- AI 回复详情 -->
    <ElDrawer
      v-model="detail.visible"
      title="AI 回复详情"
      size="min(860px, 96vw)"
      append-to-body
      destroy-on-close
      @close="cancel"
    >
      <div
        v-if="detail.row"
        v-loading="detail.loading"
        class="detail"
      >
        <h3>{{ detail.row.question }}</h3>
        <p>
          <AiPlatform
            :name="detail.row.platform"
            show-name
          />
          · 第 {{ detail.row.sample }} 轮 · 回复 ID
          {{ detail.row.id }}
        </p>
        <ElButton
          v-if="detail.failed"
          @click="open(detail.row)"
        >
          明细加载失败，点击重试
        </ElButton>
        <template v-if="detail.record">
          <ElAlert
            v-if="
              detail.record.mentioned === '否' &&
              detail.record.answer?.includes(detail.record.brand)
            "
            title="原文含品牌名，但原表标记为未提及，请结合原文复核。"
            type="warning"
            :closable="false"
          />
          <dl>
            <template
              v-for="[key, label] in fields"
              :key="key"
            >
              <dt>{{ label }}</dt>
              <dd>{{ display(detail.record[key]) }}</dd>
            </template>
          </dl>
          <a
            v-if="detail.record.share"
            :href="detail.record.share"
            target="_blank"
            rel="noopener noreferrer"
          >
            打开原始对话 ↗
          </a>
          <details
            v-for="[key, label] in sections"
            :key="key"
            :open="key === 'answer'"
          >
            <summary>{{ label }}</summary>
            <div class="text">{{ display(detail.record[key]) }}</div>
          </details>
        </template>
      </div>
    </ElDrawer>
  </section>
</template>

<script setup>
import AiPlatform from "../../components/AiPlatform.vue";
import { onBeforeUnmount, reactive, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Back, ChatLineSquare } from "@element-plus/icons-vue";
import {
  ElAlert,
  ElButton,
  ElDrawer,
  ElIcon,
  ElInput,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
} from "element-plus";
import { getReportReplies, getReportReply } from "../../apis/reports.js";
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

// AI 回复详情
const detail = reactive({
  visible: false,
  row: null,
  record: null,
  loading: false,
  failed: false,
});
let replyId = 0;

const cancel = () => {
  replyId++;
  detail.record = null;
  detail.loading = false;
  detail.failed = false;
};

onBeforeUnmount(() => {
  requestId++;
  cancel();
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
const fields = [
  ["brand", "品牌"],
  ["date", "报告日期"],
  ["intent", "意图"],
  ["num", "问句编号"],
  ...columns,
  ["top3", "是否 Top3"],
  ["first", "是否首推"],
  ["sentimentScore", "情感分"],
  ["status", "质量状态"],
  ["accuracy", "准确性分"],
  ["freshness", "时效性分"],
  ["accuracyCount", "准确性问题数"],
  ["freshnessCount", "时效性问题数"],
];
const sections = [
  ["answer", "回复原文"],
  ["snippets", "本品相关描述（原文）"],
  ["peers", "同答提及品牌"],
  ["veto", "一票否决"],
  ["accuracyNote", "准确性说明"],
  ["accuracyIssues", "准确性问题明细"],
  ["freshnessNote", "时效性说明"],
  ["freshnessIssues", "时效性问题明细"],
  ["verification", "核验来源"],
  ["sources", "引用来源"],
  ["cards", "商品卡"],
  ["screenshot", "截图链接"],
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

const open = async (row) => {
  cancel();
  detail.row = row;
  detail.visible = true;
  const id = replyId;
  detail.loading = true;
  try {
    const response = await getReportReply(route.params.reportId, row.id);
    if (id !== replyId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未找到回复明细。");
    }
    detail.record = response.data;
  } catch {
    if (id === replyId) detail.failed = true;
  } finally {
    if (id === replyId) detail.loading = false;
  }
};

watch(
  () => route.fullPath,
  () => {
    cancel();
    detail.visible = false;
    list.result = null;
    list.brand = "";
    const { keyword, platform } = route.query;
    list.keyword = typeof keyword === "string" ? keyword : "";
    list.filters = typeof platform === "string" ? { platform } : {};
    search();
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

small,
.detail p {
  color: #637897;
}

.el-pagination {
  margin-top: 16px;
  overflow: auto;
  justify-content: flex-end;
}

.detail {
  min-height: 220px;
  color: #213753;
  font-size: 16px;
}

dl {
  display: grid;
  grid-template-columns: repeat(2, 108px minmax(0, 1fr));
  gap: 10px;
  background: #f5f8fd;
  padding: 14px;
  border-radius: 10px;
}

@media (max-width: 600px) {
  dl {
    grid-template-columns: 108px 1fr;
  }
}

dt {
  color: #464646;
}

dd {
  margin: 0;
}

details {
  border-bottom: 1px solid #e3ebf6;
}

summary {
  font-weight: 600;
  cursor: pointer;
  padding: 16px 0;
}

.text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.8;
  padding-bottom: 18px;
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
