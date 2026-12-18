<template>
  <!-- 诊断报告列表 -->
  <section class="projects-page">
    <div class="header-container">
      <h1 class="header-title">可见性诊断报告</h1>
      <ElButton
        type="primary"
        :icon="Plus"
        @click="goCreate"
      >
        发起新诊断
      </ElButton>
    </div>

    <div class="search-container">
      <ElForm
        :inline="true"
        :model="filters"
        @submit.prevent
      >
        <ElFormItem label="项目名称">
          <ElInput
            v-model="filters.keyword"
            placeholder="请输入项目名称"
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

    <!-- 项目列表表格 -->
    <div
      v-loading="projectList.loading"
      class="list-container"
    >
      <ElTable
        :data="projectList.lists"
        row-key="project_id"
        empty-text="没有符合条件的诊断报告"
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
          min-width="200"
        >
          <template #default="{ row }">
            <span
              v-if="!row.core_terms?.length"
              class="cell-muted"
              >未设置</span
            >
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
          label="监测轮次"
          width="100"
          align="center"
        >
          <template #default="{ row }">{{ row.round_count }} 轮</template>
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
          prop="create_user"
          label="创建人"
          width="110"
          align="center"
          show-overflow-tooltip
        />
        <ElTableColumn
          label="创建时间"
          width="160"
          align="center"
        >
          <template #default="{ row }">
            <span class="cell-muted">
              {{ row.sample ? row.create_at : formatDateTime(row.create_at) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="操作"
          width="160"
          align="center"
          fixed="right"
        >
          <template #default="{ row }">
            <ElButton
              link
              type="primary"
              :disabled="!row.report_id"
              @click="openReport(row.report_id)"
            >
              查看报告
            </ElButton>
            <ElButton
              link
              type="danger"
              :loading="deletingId === row.project_id"
              :disabled="Boolean(deletingId)"
              @click="handleDelete(row)"
            >
              删除
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>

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
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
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
import { Plus } from "@element-plus/icons-vue";
import ErrorBar from "../../components/ErrorBar.vue";
import { deleteProject, getProjectList } from "../../apis/project.js";
import {
  getProjectStatus,
  PROJECT_STATUS_OPTIONS,
} from "../../utils/projectStatus.js";
import { formatDateTime } from "../../utils/dateFormat.js";

const router = useRouter();

/** 列表加载失败提示。 */
const LIST_ERROR_TEXT = "诊断报告加载失败，请重试。";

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
// 项目列表筛选条件
const filters = reactive({
  keyword: "",
  project_status: "",
  date_range: [],
});
/** 请求序号，连续查询时只有最后一次结果可以更新列表。 */
let requestId = 0;

/**
 * 表格序号按当前分页连续编号。
 * @param {number} index 行下标。
 * @returns {number} 序号。
 */
const serialNumber = (index) => {
  return (projectList.page - 1) * projectList.page_size + index + 1;
};

/**
 * 组装列表查询参数，空筛选项不传给接口。
 * @returns {Object} 查询参数。
 */
const buildParams = () => {
  const params = {
    page: projectList.page,
    page_size: projectList.page_size,
  };
  const keyword = filters.keyword.trim();
  const [startDate, endDate] = filters.date_range || [];
  if (keyword) params.keyword = keyword;
  if (filters.project_status) params.project_status = filters.project_status;
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  return params;
};

/**
 * 查询诊断报告列表。
 * @returns {void}
 */
const loadProjects = () => {
  const currentRequestId = ++requestId;
  projectList.loading = true;
  projectList.error = "";
  getProjectList(buildParams())
    .then((response) => {
      if (currentRequestId !== requestId) return;
      if (response?.code !== 200 || !Array.isArray(response.data?.lists)) {
        throw new Error(response?.message || LIST_ERROR_TEXT);
      }
      projectList.lists = response.data.lists;
      Object.assign(projectList, response.data.page_info);
    })
    .catch((error) => {
      if (currentRequestId === requestId) {
        projectList.error = error.message || LIST_ERROR_TEXT;
      }
    })
    .finally(() => {
      if (currentRequestId === requestId) projectList.loading = false;
    });
};

/**
 * 按当前筛选条件重新查询，并回到第一页。
 * @returns {void}
 */
const handleSearch = () => {
  projectList.page = 1;
  loadProjects();
};

/**
 * 清空筛选条件后重新查询。
 * @returns {void}
 */
const handleReset = () => {
  filters.keyword = "";
  filters.project_status = "";
  filters.date_range = [];
  handleSearch();
};

const openReport = (reportId) => {
  router.push({
    name: reportId === "m8" ? "visibilityReport" : "monitorReport",
    params: { reportId },
  });
};

/**
 * 发起新诊断。
 * @returns {void}
 */
const goCreate = () => {
  router.push("/brand-research");
};

/**
 * 删除项目，确认后提交并刷新列表。
 * @param {Object} row 项目记录。
 * @returns {void}
 */
const handleDelete = (row) => {
  if (deletingId.value) return;
  deletingId.value = row.project_id;
  ElMessageBox.confirm(
    `删除“${row.project_name}”将移除品牌资料、监测配置和全部诊断轮次。` +
      "内置示例刷新页面后恢复，自己创建的项目无法恢复。确认删除？",
    "删除项目",
    {
      confirmButtonText: "确认删除",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(() => deleteProject({ project_id: row.project_id }))
    .then((response) => {
      if (response.code === 200) {
        ElMessage.success("项目已删除。");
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
  requestId += 1;
});

onMounted(loadProjects);
</script>

<style scoped>
.projects-page {
  display: flex;
  flex-direction: column;
  gap: var(--geo-page-margin);
  width: 100%;
}

.projects-page .header-container {
  margin-bottom: 0;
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

/* 手机端 */
@media (max-width: 768px) {
  .projects-page {
    gap: 12px;
  }
}
</style>
