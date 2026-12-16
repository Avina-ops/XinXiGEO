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
      <ElTable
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
          label="查询日期"
          min-width="130"
        >
          <template #default="{ row }">
            {{ row.profile.queryDate || "—" }}
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="任务状态"
          min-width="245"
        >
          <template #default="{ row }">
            <ElTag
              v-if="row.sample"
              type="success"
            >
              已完成 · 示例数据
            </ElTag>
            <span v-else>
              {{ formatDateTime(new Date(row.createdAt)) }} 提交 · 模拟任务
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
              @click="router.push({ name: 'intentReport' })"
            >
              {{ row.sample ? "查看报告" : "查看传祺M8示例报告" }}
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { ElButton, ElInput, ElTable, ElTableColumn, ElTag } from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import { formatDateTime } from "../../utils/dateFormat.js";
import { currentUser } from "../../stores/modules/account.js";
import { readIntentTasks } from "../../utils/intentTasks.js";

const tasks = [
  {
    id: "m8-20261214",
    sample: true,
    profile: {
      brandName: "传祺M8",
      queryDate: "2026-12-14",
    },
  },
  ...readIntentTasks(currentUser.value.id),
];

const router = useRouter();
const keyword = ref("");
const filteredTasks = computed(() => {
  const term = keyword.value.trim().toLowerCase();
  return tasks.filter((task) =>
    task.profile.brandName.toLowerCase().includes(term),
  );
});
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
