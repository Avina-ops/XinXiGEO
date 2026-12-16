<template>
  <section>
    <div class="header-container">
      <h1 class="header-title">洞察报告</h1>
      <ElButton
        type="primary"
        :icon="Plus"
        @click="router.push('/intent-insight')"
      >
        发起新洞察
      </ElButton>
    </div>
    <div class="intent-tasks">
      <ElInput
        v-model="keyword"
        placeholder="搜索产品或品牌"
        :prefix-icon="Search"
        clearable
      />
      <ErrorBar
        v-if="error"
        :message="error"
        @retry="load"
      />
      <ElTable
        v-else
        v-loading="loading"
        :data="filteredTasks"
        row-key="id"
        empty-text="暂无匹配的洞察报告"
      >
        <ElTableColumn
          label="产品或品牌"
          min-width="190"
        >
          <template #default="{ row }">
            {{ row.profile.brandName }}
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="任务状态"
          min-width="245"
        >
          <template #default="{ row }">
            <ElTag
              v-if="row.report_id"
              type="success"
            >
              {{ row.sample ? "已完成 · 示例数据" : "已完成" }}
            </ElTag>
            <span v-else>
              {{ formatDateTime(new Date(row.createdAt)) }} 提交 · 生成中
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="操作"
          width="170"
          fixed="right"
        >
          <template #default="{ row }">
            <ElButton
              v-if="row.report_id"
              type="primary"
              link
              @click="openReport(row.report_id)"
            >
              查看报告
            </ElButton>
            <span v-else>待生成</span>
          </template>
        </ElTableColumn>
      </ElTable>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElInput,
  ElLoading,
  ElTable,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import { formatDateTime } from "../../utils/dateFormat.js";
import ErrorBar from "../../components/ErrorBar.vue";
import { getIntentReports } from "../../apis/reports.js";

const vLoading = ElLoading.directive;
const data = ref(null);
const loading = ref(false);
const error = ref("");

const load = async () => {
  if (loading.value) return;
  loading.value = true;
  error.value = "";
  try {
    const response = await getIntentReports();
    if (response?.code !== 200 || !Array.isArray(response.data?.lists)) {
      throw new Error(response?.message || "洞察报告列表加载失败。");
    }
    data.value = response.data;
  } catch (reason) {
    error.value = reason?.message || "洞察报告列表加载失败，请重试。";
  } finally {
    loading.value = false;
  }
};

const router = useRouter();
const openReport = (reportId) => {
  router.push({
    name: "intentReport",
    params: { reportId },
  });
};

const keyword = ref("");
const filteredTasks = computed(() => {
  const term = keyword.value.trim().toLowerCase();
  return (data.value?.lists || []).filter((task) =>
    task.profile.brandName.toLowerCase().includes(term),
  );
});

onMounted(load);
</script>

<style scoped>
.intent-tasks {
  padding: 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

.el-input {
  max-width: 320px;
  margin-bottom: 16px;
}
</style>
