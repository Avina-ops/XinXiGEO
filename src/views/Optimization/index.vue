<template>
  <section class="optimization-page">
    <div class="header-container">
      <div class="header-brand">
        <h1 class="header-title">
          {{ isDetail ? "优化策略详情" : "优化策略" }}
        </h1>
        <p
          v-if="!isDetail"
          class="header-desc"
        >
          根据诊断报告发现的问题生成优化策略，确认后执行并生成内容。
        </p>
      </div>
      <div class="header-actions">
        <ElButton
          v-if="isDetail"
          :icon="Back"
          @click="backToList"
        >
          返回策略列表
        </ElButton>
        <ElButton
          v-else
          :icon="Tickets"
          @click="openProjects"
        >
          诊断报告
        </ElButton>
      </div>
    </div>

    <StrategyDetail
      v-if="isDetail"
      :project-id="projectId"
      :strategy-id="strategyId"
      :key="route.fullPath"
    />

    <template v-else>
      <div class="search-container">
        <ElForm
          :inline="true"
          :model="filters"
          @submit.prevent
        >
          <ElFormItem label="项目名称">
            <ElInput
              v-model="filters.project_name"
              placeholder="请输入项目名称"
              clearable
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            />
          </ElFormItem>
          <ElFormItem label="品牌名称">
            <ElInput
              v-model="filters.conv_term"
              placeholder="请输入品牌名称"
              clearable
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            />
          </ElFormItem>
          <ElFormItem label="项目状态">
            <ElSelect
              v-model="filters.project_status"
              placeholder="全部状态"
              clearable
              @change="handleSearch"
            >
              <ElOption
                v-for="status in PROJECT_STATUS_OPTIONS"
                :key="status.value"
                :label="status.text"
                :value="status.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="创建时间">
            <ElDatePicker
              v-model="filters.date_range"
              type="daterange"
              value-format="YYYY-MM-DD"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              unlink-panels
              @change="handleSearch"
            />
          </ElFormItem>
          <ElFormItem>
            <ElButton
              type="primary"
              :loading="projectList.loading"
              @click="handleSearch"
            >
              查询
            </ElButton>
            <ElButton
              :disabled="projectList.loading"
              @click="handleReset"
            >
              重置
            </ElButton>
          </ElFormItem>
        </ElForm>
      </div>

      <ErrorBar
        v-if="projectList.error"
        :message="projectList.error"
        @retry="loadProjects"
      />

      <div
        v-loading="projectList.loading"
        class="list-container"
      >
        <ElTable
          :data="projectList.lists"
          row-key="project_id"
          empty-text="没有符合条件的优化策略。"
        >
          <ElTableColumn
            label="序号"
            type="index"
            width="60"
            align="center"
            :index="serialNumber"
          />
          <ElTableColumn
            label="项目名称"
            min-width="200"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <strong class="cell-strong">{{ row.project_name }}</strong>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="核心词"
            min-width="180"
          >
            <template #default="{ row }">
              <span
                v-if="!row.core_terms?.length"
                class="cell-muted"
              >
                未设置
              </span>
              <span
                v-for="term in row.core_terms"
                :key="term.core_term_id"
                class="term-chip"
              >
                {{ term.name }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="项目周期"
            width="200"
            align="center"
          >
            <template #default="{ row }">
              {{ formatDateRange(row.start_date, row.end_date) }}
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="策略状态"
            width="110"
            align="center"
          >
            <template #default="{ row }">
              <ElTag
                v-if="getStrategyStatus(row.strategy_status)"
                :type="getStrategyStatus(row.strategy_status).tagType"
                size="small"
                round
              >
                {{ getStrategyStatus(row.strategy_status).text }}
              </ElTag>
              <span
                v-else
                class="cell-muted"
              >
                未生成
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="项目状态"
            width="110"
            align="center"
          >
            <template #default="{ row }">
              <ElTag
                :type="getProjectStatus(row.project_status)?.tagType || 'info'"
                size="small"
                round
              >
                {{ getProjectStatus(row.project_status)?.text || "—" }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="创建时间"
            width="160"
            align="center"
          >
            <template #default="{ row }">
              <span class="cell-muted">
                {{ formatDateTime(row.create_at) }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="操作"
            width="190"
            align="center"
            fixed="right"
          >
            <template #default="{ row }">
              <ElButton
                link
                type="primary"
                @click="openStrategy(row)"
              >
                {{ row.strategy_id ? "策略" : "创建策略" }}
              </ElButton>
              <ElButton
                link
                type="primary"
                @click="openProject(row)"
              >
                诊断报告
              </ElButton>
              <ElButton
                link
                type="danger"
                :loading="deletingId === row.project_id"
                :disabled="Boolean(deletingId) || !row.strategy_id"
                @click="handleDelete(row)"
              >
                删除
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>

      <div class="pagination-wrapper">
        <ElPagination
          v-model:current-page="projectList.page"
          v-model:page-size="projectList.page_size"
          :total="projectList.total"
          :page-sizes="[10, 20, 50]"
          background
          layout="total, sizes, prev, pager, next"
          @change="loadProjects"
        />
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ElButton,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from "element-plus";
import { Back, Tickets } from "@element-plus/icons-vue";
import ErrorBar from "../../components/ErrorBar.vue";
import StrategyDetail from "./StrategyDetail.vue";
import {
  deleteOptimizeProject,
  getOptimizeProjectList,
} from "../../apis/optimization.js";
import {
  getProjectStatus,
  getStrategyStatus,
  PROJECT_STATUS_OPTIONS,
} from "../../utils/projectStatus.js";
import { formatDateRange, formatDateTime } from "../../utils/dateFormat.js";

const route = useRoute();
const router = useRouter();

// 项目列表及分页状态
const projectList = reactive({
  lists: [],
  loading: false,
  error: "",
  page: 1,
  page_size: 10,
  total: 0,
});
const deletingId = ref(null);
const filters = reactive({
  project_name: "",
  conv_term: "",
  project_status: "",
  date_range: [],
});

let requestId = 0;

const projectId = computed(() => route.query.project || "");
const strategyId = computed(() => route.query.strategy || "");
const isDetail = computed(() => Boolean(projectId.value));

// 表格序号按当前分页连续编号
const serialNumber = (index) => {
  return (projectList.page - 1) * projectList.page_size + index + 1;
};

// 组装列表查询参数，空筛选项不传给接口
const buildParams = () => {
  const params = {
    page: projectList.page,
    page_size: projectList.page_size,
  };
  const projectName = filters.project_name.trim();
  const convTerm = filters.conv_term.trim();
  const [startDate, endDate] = filters.date_range || [];
  if (projectName) params.project_name = projectName;
  if (convTerm) params.conv_term = convTerm;
  if (filters.project_status) params.project_status = filters.project_status;
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  return params;
};

// 查询优化策略列表
const loadProjects = () => {
  const id = ++requestId;
  projectList.loading = true;
  projectList.error = "";
  return getOptimizeProjectList(buildParams())
    .then((response) => {
      if (id !== requestId) return;
      if (response.code === 200) {
        projectList.lists = response.data.lists;
        Object.assign(projectList, response.data.page_info);
      }
    })
    .catch((error) => {
      if (id === requestId) {
        projectList.error = error.message || "优化策略加载失败，请重试。";
      }
    })
    .finally(() => {
      if (id === requestId) projectList.loading = false;
    });
};

// 按当前筛选条件重新查询，并回到第一页
const handleSearch = () => {
  projectList.page = 1;
  loadProjects();
};

// 清空筛选条件后重新查询
const handleReset = () => {
  filters.project_name = "";
  filters.conv_term = "";
  filters.project_status = "";
  filters.date_range = [];
  handleSearch();
};

// 进入优化策略详情，未生成策略时进入创建流程
const openStrategy = (row) => {
  const query = { project: row.project_id };
  if (row.strategy_id) query.strategy = row.strategy_id;
  router.push({
    path: "/optimization",
    query,
  });
};

// 打开来源诊断报告
const openProject = (row) => {
  router.push({
    path: "/projects",
    query: { project: row.project_id },
  });
};

// 返回优化策略列表
const backToList = () => {
  router.push({ path: "/optimization" });
};

// 打开诊断报告列表
const openProjects = () => {
  router.push("/projects");
};

// 删除优化策略，确认后提交并刷新列表
const handleDelete = (row) => {
  if (deletingId.value) return;
  deletingId.value = row.project_id;
  ElMessageBox.confirm(
    `确认删除“${row.project_name}”的优化策略？诊断报告和已生成的文章将保留。`,
    "删除优化策略",
    {
      confirmButtonText: "确认删除",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(() => deleteOptimizeProject({ project_id: row.project_id }))
    .then((response) => {
      if (response.code === 200) {
        ElMessage.success("优化策略已删除。");
        if (projectList.lists.length === 1 && projectList.page > 1) {
          projectList.page--;
        }
        loadProjects();
      }
    })
    .catch((error) => {
      if (error !== "cancel" && error !== "close") {
        ElMessage.error(error.message || "删除失败，请重试。");
      }
    })
    .finally(() => {
      deletingId.value = null;
    });
};

onBeforeUnmount(() => {
  requestId++;
});

watch(
  projectId,
  (id) => {
    if (!id) loadProjects();
  },
  { immediate: true },
);
</script>

<style scoped>
.optimization-page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.optimization-page .header-container {
  margin-bottom: 0;
}

.header-brand {
  min-width: 0;
}

.cell-strong {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.cell-muted {
  color: var(--geo-text-sub);
}

.term-chip {
  display: inline-block;
  margin: 2px 6px 2px 0;
  padding: 1px 8px;
  border-radius: 10px;
  background: #eef4ff;
  color: #2f6bff;
  font-size: var(--geo-font-size-base);
  line-height: 18px;
}
</style>
