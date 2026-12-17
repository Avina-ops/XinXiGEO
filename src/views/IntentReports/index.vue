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
    <!-- 洞察报告列表 -->
    <div class="intent-tasks">
      <ElInput
        v-model="list.keyword"
        placeholder="搜索产品或品牌"
        :prefix-icon="Search"
        clearable
      />
      <ErrorBar
        v-if="list.error"
        :message="list.error"
        @retry="load"
      />
      <ElTable
        v-else
        v-loading="list.loading"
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
              type="primary"
              link
              :disabled="!row.report_id"
              @click="openReport(row.report_id)"
            >
              查看报告
            </ElButton>
            <ElButton
              type="danger"
              link
            >
              删除
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive } from "vue";
import { useRouter } from "vue-router";
import { ElButton, ElInput, ElTable, ElTableColumn, ElTag } from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import { formatDateTime } from "../../utils/dateFormat.js";
import ErrorBar from "../../components/ErrorBar.vue";
import { getIntentReports } from "../../apis/reports.js";

const list = reactive({
  keyword: "",
  rows: [],
  loading: false,
  error: "",
});

const load = async () => {
  if (list.loading) return;
  list.loading = true;
  list.error = "";
  try {
    const response = await getIntentReports();
    if (response?.code !== 200 || !Array.isArray(response.data?.lists)) {
      throw new Error(response?.message || "洞察报告列表加载失败。");
    }
    list.rows = response.data.lists;
  } catch (reason) {
    list.error = reason?.message || "洞察报告列表加载失败，请重试。";
  } finally {
    list.loading = false;
  }
};

const router = useRouter();
const openReport = (reportId) => {
  router.push({
    name: "intentReport",
    params: { reportId },
  });
};

const filteredTasks = computed(() => {
  const term = list.keyword.trim().toLowerCase();
  return list.rows.filter((task) =>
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

/* 手机端：收窄卡片内边距，搜索框占满整行 */
@media (max-width: 768px) {
  .intent-tasks {
    padding: 12px;
  }

  .el-input {
    max-width: none;
    width: 100%;
  }
}
</style>
