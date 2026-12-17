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
      {{ error }}，点击重试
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
import { ElButton, ElInput, ElTable, ElTableColumn } from "element-plus";
import { getProjects } from "../../apis/monitor.js";
import { currentUser } from "../../stores/modules/account.js";

const keyword = ref("");
const questions = ref([]);
const loading = ref(false);
const error = ref("");
const filtered = computed(() => {
  const search = keyword.value.trim().toLowerCase();
  return questions.value.filter(({ product, intentLabel, text }) =>
    [product, intentLabel, text].join(" ").toLowerCase().includes(search),
  );
});

const loadQuestions = async () => {
  if (loading.value) return;
  loading.value = true;
  error.value = "";
  try {
    const response = await getProjects(currentUser.value.id);
    questions.value = response.data.lists.flatMap((project) =>
      (project.monitor?.questions || []).map((item) => ({
        ...item,
        key: project.id + ":" + item.id,
        product: project.brand.productName,
      })),
    );
  } catch (cause) {
    error.value = cause.message || "加载失败";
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
  color: #464646;
}

.bank .el-input {
  max-width: 400px;
  margin-bottom: 16px;
}

/* 手机端：收窄内边距，搜索框占满整行 */
@media (max-width: 768px) {
  .bank {
    padding: 14px;
  }

  .bank h1 {
    font-size: 18px;
  }

  .bank .el-input {
    max-width: none;
    width: 100%;
  }
}
</style>
