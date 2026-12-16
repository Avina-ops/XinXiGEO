<template>
  <div class="header-container">
    <h1 class="header-title">回复明细{{ brand ? " —— " + brand : "" }}</h1>
    <ElButton
      :icon="Back"
      @click="returnToReport"
    >
      返回诊断报告
    </ElButton>
  </div>
  <section class="module">
    <h2>
      <ElIcon><ChatLineSquare /></ElIcon>
      AI 回复
      <span v-if="result">共 {{ result.page_info.total }} 条</span>
    </h2>
    <div class="filters">
      <ElInput
        v-model="query"
        placeholder="搜索问句或回复 ID"
        clearable
        @input="search"
      />
      <ElSelect
        v-for="field in filters"
        :key="field.key"
        v-model="values[field.key]"
        :placeholder="field.label"
        :aria-label="field.label"
        clearable
        @change="search"
      >
        <ElOption
          v-for="value in result?.options[field.key] || []"
          :key="value"
          :label="field.label + ' · ' + value"
          :value="value"
        />
      </ElSelect>
      <ElButton @click="reset">重置</ElButton>
    </div>
    <ErrorBar
      v-if="error"
      :message="error"
      @retry="load"
    />
    <ElTable
      v-else
      v-loading="pending"
      :data="result?.lists || []"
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
          {{ row.platform }} · {{ row.sample }}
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
      v-model:current-page="page"
      :page-size="10"
      :total="result?.page_info.total ?? 0"
      layout="total, prev, pager, next"
      :pager-count="5"
      @current-change="load"
    />
    <ElDrawer
      v-model="drawer"
      title="AI 回复详情"
      size="min(860px, 96vw)"
      append-to-body
      destroy-on-close
      @close="cancel"
    >
      <div
        v-if="selected"
        v-loading="loading"
        class="detail"
      >
        <h3>{{ selected.question }}</h3>
        <p>
          {{ selected.platform }} · 第 {{ selected.sample }} 轮 · 回复 ID
          {{ selected.id }}
        </p>
        <ElButton
          v-if="failed"
          @click="open(selected)"
        >
          明细加载失败，点击重试
        </ElButton>
        <template v-if="record">
          <ElAlert
            v-if="
              record.mentioned === '否' && record.answer?.includes(record.brand)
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
              <dd>{{ display(record[key]) }}</dd>
            </template>
          </dl>
          <a
            v-if="record.share"
            :href="record.share"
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
            <div class="text">{{ display(record[key]) }}</div>
          </details>
        </template>
      </div>
    </ElDrawer>
  </section>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Back, ChatLineSquare } from "@element-plus/icons-vue";
import {
  ElAlert,
  ElButton,
  ElDrawer,
  ElIcon,
  ElInput,
  ElLoading,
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
const brand = ref("");
const returnToReport = () => {
  router.push({
    name: "visibilityReport",
    params: { reportId: route.params.reportId },
  });
};

const vLoading = ElLoading.directive;
const page = ref(1);
const query = ref("");
const values = ref({});
const drawer = ref(false);
const selected = ref(null);
const result = ref(null);
const pending = ref(false);
const error = ref("");
let requestId = 0;

const load = async () => {
  const id = ++requestId;
  pending.value = true;
  error.value = "";
  try {
    const response = await getReportReplies(route.params.reportId, {
      page: page.value,
      page_size: 10,
      keyword: query.value,
      ...values.value,
    });
    if (id !== requestId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未获取到回复列表数据。");
    }
    result.value = response.data;
    brand.value = response.data.lists[0]?.brand || brand.value;
  } catch (reason) {
    if (id !== requestId) return;
    result.value = null;
    error.value = reason?.message || "回复列表加载失败，请重试。";
  } finally {
    if (id === requestId) pending.value = false;
  }
};

onBeforeUnmount(() => {
  requestId++;
});

const record = ref(null);
const loading = ref(false);
const failed = ref(false);
let replyId = 0;

const cancel = () => {
  replyId++;
  record.value = null;
  loading.value = false;
  failed.value = false;
};

onBeforeUnmount(cancel);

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
  query.value = "";
  values.value = {};
};

// 回到第一页查询
const search = () => {
  page.value = 1;
  load();
};

// 重置筛选条件并查询
const reset = () => {
  clearFilters();
  search();
};

const open = async (row) => {
  cancel();
  selected.value = row;
  drawer.value = true;
  const id = replyId;
  loading.value = true;
  try {
    const response = await getReportReply(route.params.reportId, row.id);
    if (id !== replyId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未找到回复明细。");
    }
    record.value = response.data;
  } catch {
    if (id === replyId) failed.value = true;
  } finally {
    if (id === replyId) loading.value = false;
  }
};

watch(
  () => route.fullPath,
  () => {
    cancel();
    drawer.value = false;
    result.value = null;
    brand.value = "";
    const { keyword, platform } = route.query;
    query.value = typeof keyword === "string" ? keyword : "";
    values.value = typeof platform === "string" ? { platform } : {};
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
</style>
