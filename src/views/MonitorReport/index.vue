<template>
  <section class="monitor-report">
    <ElButton
      link
      type="primary"
      @click="$router.push('/projects')"
    >
      ← 返回可见性诊断报告列表
    </ElButton>
    <LoadingPanel v-if="loading" />
    <ErrorBar
      v-else-if="error"
      :message="error"
      @retry="load"
    />
    <template v-else-if="round">
      <h1>{{ round.productName }} · AI 可见性诊断报告</h1>
      <p>模拟数据 · {{ round.round_time }} · 第 {{ round.round_no }} 轮</p>
      <p>
        {{ summary.questionCount }} 条问句 × {{ summary.platformCount }} 个平台
        × {{ round.sampleTotal }} 次采样，共 {{ summary.total }} 条回复
      </p>
      <div class="metrics">
        <div
          v-for="metric in summary.metrics"
          :key="metric.label"
        >
          {{ metric.label }}
          <strong>{{ metric.value }}</strong>
          {{ metric.detail }}
        </div>
      </div>
      <p>前三项指标仅统计未指定品牌的自然提问。</p>
      <ElAlert
        v-if="summary.insight"
        type="info"
        :title="summary.insight"
        :closable="false"
      />
      <h2>平台采样明细</h2>
      <ElTable
        :data="round.results"
        stripe
      >
        <ElTableColumn
          prop="platform"
          label="平台"
          width="120"
        />
        <ElTableColumn
          prop="question"
          label="用户问句"
          min-width="220"
        />
        <ElTableColumn
          prop="mentionCount"
          label="提及次数"
          width="100"
        />
        <ElTableColumn
          prop="recommendCount"
          label="推荐次数"
          width="100"
        />
        <ElTableColumn
          prop="answer"
          label="模拟回答示例"
          min-width="320"
        />
      </ElTable>
    </template>
    <ElEmpty
      v-else
      description="本轮暂无诊断数据"
    />
  </section>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import {
  ElAlert,
  ElButton,
  ElEmpty,
  ElTable,
  ElTableColumn,
} from "element-plus";
import ErrorBar from "../../components/ErrorBar.vue";
import LoadingPanel from "../../components/LoadingPanel.vue";
import { getProjectMonitorRounds } from "../../apis/project.js";

const route = useRoute();
const loading = ref(false);
const error = ref("");
const round = ref(null);
const summary = computed(() => round.value?.summary);
let sequence = 0;

const load = async () => {
  const id = ++sequence;
  loading.value = true;
  error.value = "";
  round.value = null;
  try {
    const response = await getProjectMonitorRounds({
      project_id: route.params.reportId,
    });
    if (id !== sequence) return;
    if (response?.code !== 200 || !Array.isArray(response.data?.lists)) {
      throw new Error(response?.message || "诊断报告加载失败");
    }
    const latest = response.data.lists[0];
    if (latest?.summary && latest.results?.length) round.value = latest;
  } catch (reason) {
    if (id === sequence) error.value = reason?.message || "诊断报告加载失败";
  } finally {
    if (id === sequence) loading.value = false;
  }
};

watch(() => route.params.reportId, load, { immediate: true });
</script>

<style scoped>
.monitor-report {
  min-width: 0;
  padding: clamp(16px, 3vw, 36px);
  border-radius: 16px;
  background: white;
  color: #172b4d;
}

h1,
h2 {
  margin: 24px 0 12px;
}

h2 {
  font-size: 18px;
}

p {
  margin: 10px 0;
  color: #586c87;
  line-height: 1.7;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
  gap: 12px;
  margin: 24px 0 12px;
}

.metrics > div {
  padding: 18px;
  background: #f3f7ff;
  border-radius: 12px;
  font-size: 14px;
}

strong {
  display: block;
  margin: 10px 0;
  color: #315cdb;
  font-size: 26px;
}
</style>
