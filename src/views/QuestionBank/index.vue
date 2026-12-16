<template>
  <section class="bank">
    <h1>用户问题库</h1>
    <p>这里汇总了你提交诊断时确认的问句。</p>
    <ElInput
      v-model="keyword"
      placeholder="搜索产品、意图或问句"
      clearable
    />
    <ElButton
      v-if="error"
      @click="loadQuestions"
    >
      加载失败，点击重试
    </ElButton>
    <ElTable
      v-else
      v-loading="loading"
      :data="filtered"
      row-key="key"
      :empty-text="
        keyword ? '没有匹配的问句' : '暂无问句，请先提交一次 AI 可见性诊断'
      "
    >
      <ElTableColumn
        label="产品或品牌"
        prop="product"
        width="190"
      />
      <ElTableColumn
        label="用户意图"
        prop="intentLabel"
        width="180"
      />
      <ElTableColumn
        label="诊断问句"
        prop="text"
        min-width="260"
      />
    </ElTable>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import {
  ElButton,
  ElInput,
  ElTable,
  ElTableColumn,
  ElLoading,
} from "element-plus";
import { getProjects } from "../../apis/monitor.js";
import { currentUser } from "../../stores/modules/account.js";

const vLoading = ElLoading.directive;
const keyword = ref("");
const questions = ref([]);
const loading = ref(false);
const error = ref(false);
const filtered = computed(() => {
  const search = keyword.value.trim().toLowerCase();
  return questions.value.filter(({ product, intentLabel, text }) =>
    [product, intentLabel, text].join(" ").toLowerCase().includes(search),
  );
});

const loadQuestions = async () => {
  if (loading.value) return;
  loading.value = true;
  error.value = false;
  try {
    const projects = await getProjects(currentUser.value.id);
    questions.value = projects.flatMap((project) =>
      (project.monitor?.questions || []).map((item) => ({
        ...item,
        key: project.id + ":" + item.id,
        product: project.brand.productName,
      })),
    );
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
};

onMounted(loadQuestions);
</script>

<style scoped>
.bank {
  padding: 24px;
  border-radius: 14px;
  background: #fff;
  color: #192c48;
}

.bank h1 {
  margin: 0;
  font-size: 22px;
}

.bank p {
  color: #60718a;
}

.bank .el-input {
  max-width: 400px;
  margin-bottom: 16px;
}
</style>
