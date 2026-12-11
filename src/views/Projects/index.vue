<template>
  <section class="projects-page">
    <div class="header-container">
      <div class="header-brand">
        <h1 class="header-title">
          {{ isDetail ? "品牌项目详情" : "品牌项目" }}
        </h1>
        <p class="header-desc">
          {{
            isDetail
              ? "按品牌调研、监测配置、监测轮次三个步骤回看项目数据。"
              : "查看已创建的品牌监测项目，可按项目名称、状态和创建时间筛选。"
          }}
        </p>
      </div>
      <div class="header-actions">
        <ElButton
          v-if="isDetail"
          :icon="Back"
          @click="backToList"
        >
          返回项目列表
        </ElButton>
        <ElButton
          v-else
          type="primary"
          :icon="Plus"
          @click="goCreate"
          >新建品牌项目</ElButton
        >
      </div>
    </div>

    <ProjectDetail
      v-if="isDetail"
      :project-id="projectId"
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
              v-model="filters.keyword"
              placeholder="项目名称或品牌名称"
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
          @click="loadProjects"
          >重试</ElButton
        >
      </p>

      <div
        v-loading="listLoading"
        class="list-container"
      >
        <ElTable
          :data="projects"
          row-key="project_id"
          empty-text="没有符合条件的项目记录。"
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
            label="品牌名称"
            width="140"
          >
            <template #default="{ row }">{{ row.conv_term || "—" }}</template>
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
            label="监测周期"
            width="200"
            align="center"
          >
            <template #default="{ row }">{{
              formatDateRange(row.start_date, row.end_date)
            }}</template>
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
              <span class="cell-muted">{{
                formatDateTime(row.create_at)
              }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            label="操作"
            width="130"
            align="center"
            fixed="right"
          >
            <template #default="{ row }">
              <ElButton
                link
                type="primary"
                @click="openDetail(row)"
                >回看</ElButton
              >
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
            v-model:current-page="pageInfo.page"
            v-model:page-size="pageInfo.page_size"
            :total="pageInfo.total"
            :page-sizes="[10, 20, 50]"
            background
            layout="total, sizes, prev, pager, next"
            @change="loadProjects"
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
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElIcon,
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
import { Back, Plus, WarningFilled } from "@element-plus/icons-vue";
import ProjectDetail from "./components/ProjectDetail.vue";
import { deleteProject, getProjectList } from "../../apis/project.js";
import {
  getProjectStatus,
  PROJECT_STATUS_OPTIONS,
} from "../../utils/projectStatus.js";
import { formatDateRange, formatDateTime } from "../../utils/dateFormat.js";

const route = useRoute();
const router = useRouter();

const projects = ref([]);
const listLoading = ref(false);
const listError = ref("");
const deletingId = ref(null);
const filters = reactive({ keyword: "", project_status: "", date_range: [] });
const pageInfo = reactive({ page: 1, page_size: 10, total: 0 });
/** 请求序号，连续查询时只有最后一次结果可以更新列表。 */
let requestId = 0;

const projectId = computed(() => route.query.project || "");
const isDetail = computed(() => Boolean(projectId.value));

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
  const params = { page: pageInfo.page, page_size: pageInfo.page_size };
  const keyword = filters.keyword.trim();
  const [startDate, endDate] = filters.date_range || [];
  if (keyword) params.keyword = keyword;
  if (filters.project_status) params.project_status = filters.project_status;
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  return params;
};

/**
 * 查询品牌项目列表。
 * @returns {Promise<void>} 无返回值。
 */
const loadProjects = () => {
  requestId += 1;
  const currentRequestId = requestId;
  listLoading.value = true;
  listError.value = "";
  return getProjectList(buildParams())
    .then((resData) => {
      if (currentRequestId !== requestId) return;
      if (resData.code !== 200) {
        listError.value = resData.message || "项目记录加载失败，请重试。";
        return;
      }
      const { lists = [], page_info = {} } = resData.data || {};
      projects.value = lists;
      pageInfo.page = page_info.page || pageInfo.page;
      pageInfo.page_size = page_info.page_size || pageInfo.page_size;
      pageInfo.total = page_info.total ?? 0;
    })
    .catch(() => {
      if (currentRequestId === requestId)
        listError.value = "项目记录加载失败，请重试。";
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
  pageInfo.page = 1;
  loadProjects();
};

/**
 * 打开项目详情，地址中带上项目 ID 便于刷新和分享。
 * @param {Object} row 项目记录。
 * @returns {void}
 */
const openDetail = (row) => {
  router.push({ path: "/projects", query: { project: row.project_id } });
};

/**
 * 返回项目列表。
 * @returns {void}
 */
const backToList = () => {
  router.push({ path: "/projects" });
};

/**
 * 前往新建品牌项目页面。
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
  ElMessageBox.confirm(
    `删除后该项目的调研资料与监测轮次不可恢复，是否删除“${row.project_name}”？`,
    "删除项目",
    {
      confirmButtonText: "确认删除",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(() => {
      deletingId.value = row.project_id;
      return deleteProject({ project_id: row.project_id })
        .then((resData) => {
          if (resData.code !== 200) {
            ElMessage.error(resData.message || "删除失败，请重试。");
            return null;
          }
          ElMessage.success("项目已删除。");
          return loadProjects();
        })
        .catch(() => {
          ElMessage.error("删除失败，请重试。");
        })
        .finally(() => {
          deletingId.value = null;
        });
    })
    .catch(() => {});
};

onMounted(() => {
  if (!isDetail.value) loadProjects();
});

// 从详情返回列表时重新查询，避免展示过期数据。
watch(
  () => route.query.project,
  (value) => {
    if (!value) loadProjects();
  },
);

onBeforeUnmount(() => {
  requestId += 1;
});
</script>

<style scoped>
.projects-page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.projects-page .header-container {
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
