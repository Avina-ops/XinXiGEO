<template>
  <p
    v-if="loading"
    role="status"
  >
    正在加载报告…
  </p>
  <ErrorBar
    v-else-if="error"
    :message="error"
    @retry="load"
  />
  <article
    v-else-if="report"
    :key="route.params.reportId"
    ref="root"
    class="report"
  >
    <header>
      <div>
        <h1>{{ report.brand }} AI 可见性诊断报告</h1>
        <p>
          {{
            [report.date, report.source, report.platforms.join("、")]
              .filter(Boolean)
              .join(" · ")
          }}
        </p>
      </div>
      <ElButton
        :icon="Back"
        @click="$router.push('/projects')"
      >
        返回报告列表
      </ElButton>
    </header>

    <nav aria-label="报告导览">
      <b>报告导览</b>
      <ElButton
        v-for="(label, i) in navigation"
        :key="label"
        link
        type="primary"
        @click="goToSection(i)"
      >
        {{ label }}
      </ElButton>
    </nav>

    <section>
      <h2>
        <ElIcon><DataAnalysis /></ElIcon> 整体表现总览
      </h2>
      <div class="scope">
        <span>{{ report.platforms.length }} 个 AI 平台</span>
        <span>{{ report.questionCount }} 条提问词</span>
        <span>每题每平台采样 {{ report.sampleCount }} 轮</span>
        <ElButton
          link
          type="primary"
          @click="showReplies()"
        >
          查看 {{ report.responseCount }} 条回复 →
        </ElButton>
      </div>
      <div class="scores">
        <div class="total">
          综合总分
          <div>
            <strong>{{ report.score }}</strong> / 100
          </div>
          <span
            >本次采样 {{ report.responseCount }} /
            {{ report.expectedCount }}</span
          >
        </div>
        <div
          v-for="block in blocks"
          :key="block.key"
        >
          {{ block.scoreLabel }}
          <strong>{{ block.score }}</strong>
          <div
            v-for="(label, i) in block.labels"
            :key="label"
            class="metric"
          >
            <span>{{ label }} · {{ block.rules[i] }}</span>
            <b>{{ block.metrics[i] }}</b>
          </div>
        </div>
      </div>
      <p>{{ report.trendNote }}</p>
    </section>

    <section
      v-for="block in blocks"
      :key="block.key"
    >
      <h2>
        <ElIcon><component :is="icons[block.key]" /></ElIcon>
        {{ block.name }}
      </h2>
      <div class="metrics">
        <div
          v-for="(label, i) in block.labels"
          :key="label"
        >
          <div class="metric">
            {{ label }}
            <b>{{ block.metrics[i] }}</b>
          </div>
          <ElProgress
            :percentage="parseFloat(block.metrics[i])"
            :show-text="false"
            :color="block.key === 'sentiment' ? colors[i] : '#4275f5'"
          />
        </div>
      </div>
      <p>{{ block.note }}</p>
      <template v-if="block.ranks.length">
        <h3>
          {{ block.key === "exposure" ? "品牌曝光分榜单" : "品牌情感对比" }}
        </h3>
        <RankTable
          :labels="block.rankLabels"
          :target="report.brand"
          :rows="block.ranks"
        />
      </template>
      <h3>{{ block.heading }}</h3>
      <div class="low-list">
        <button
          v-for="item in block.lows"
          :key="item.platform + item.num"
          @click="showReplies(item)"
        >
          <span
            >Q{{ String(item.num).padStart(3, "0") }}　{{ item.platform }}</span
          >
          <b>{{ item.points }} 分</b>
          <span class="question">{{ item.text }}</span>
          <span class="link">查看回复 →</span>
        </button>
      </div>
      <p class="advice"><b>行动建议　</b>{{ block.advice }}</p>
    </section>

    <section>
      <h2>
        <ElIcon><Link /></ElIcon> 引用源分析
      </h2>
      <ElRadioGroup
        v-if="selected"
        :model-value="selected.platform"
        @change="platform = $event"
      >
        <ElRadioButton
          v-for="source in sources"
          :key="source.platform"
          :value="source.platform"
        >
          {{ source.platform }}
        </ElRadioButton>
      </ElRadioGroup>
      <h3 v-if="selected">
        {{ selected.platform }}引用源 Top{{ sites.length }} · 总引用
        {{ selected.total.toLocaleString("zh-CN") }} 次
      </h3>
      <RankTable
        :labels="['引用站点', '域名', '次数', '占比']"
        :rows="sites"
      />
      <p>{{ report.citationNote }}</p>
    </section>

    <section>
      <h2>
        <ElIcon><Connection /></ElIcon> 直接引用分析
      </h2>
      <p>
        AI 描述{{ report.brand }}
        时在句内标注的来源计为品牌直接引用。引用差值为平台引用次数减去品牌引用次数，差值较大的站点可优先排查内容缺口。
      </p>
      <p>{{ report.directNote }}</p>
      <div
        v-for="item in report.direct"
        :key="item.platform"
      >
        <h3>{{ item.platform }}</h3>
        <div class="scope">
          <span>可识别 {{ item.available }} 条回复</span>
          <span>提及{{ report.brand }} {{ item.mentions }} 条</span>
          <span>含直接引用的回答 {{ item.answers }} 条</span>
          <b>直接引用 {{ item.total }} 次</b>
        </div>
        <RankTable
          :labels="['站点', '域名', '平台引用', '品牌引用', '引用差值']"
          :rows="item.rows"
        />
      </div>
    </section>

    <section>
      <h2>
        <ElIcon><ShoppingBag /></ElIcon> 商品卡分析
      </h2>
      <b>{{ report.cardStatus }}</b>
      <p>{{ report.cardNote }}</p>
    </section>

    <ReplyList
      ref="replies"
      :report-id="route.params.reportId"
    />
  </article>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  ElButton,
  ElIcon,
  ElProgress,
  ElRadioButton,
  ElRadioGroup,
} from "element-plus";
import {
  Back,
  Connection,
  DataAnalysis,
  DocumentChecked,
  Histogram,
  Link,
  PieChart,
  ShoppingBag,
} from "@element-plus/icons-vue";
import { useRoute } from "vue-router";
import ErrorBar from "../../components/ErrorBar.vue";
import { getVisibilityReport } from "../../apis/reports.js";
import RankTable from "./RankTable.vue";
import ReplyList from "./ReplyList.vue";

const route = useRoute();
const report = ref(null);
const loading = ref(false);
const error = ref("");
let requestId = 0;

const load = async () => {
  const id = ++requestId;
  loading.value = true;
  error.value = "";
  try {
    const response = await getVisibilityReport(route.params.reportId);
    if (id !== requestId) return;
    if (response?.code !== 200 || !response.data) {
      throw new Error(response?.message || "未获取到报告数据。");
    }
    report.value = response.data;
  } catch (reason) {
    if (id !== requestId) return;
    report.value = null;
    error.value = reason?.message || "报告加载失败，请重试。";
  } finally {
    if (id === requestId) loading.value = false;
  }
};

onBeforeUnmount(() => {
  requestId++;
});

const blocks = computed(() => report.value?.blocks || []);
const sources = computed(() => report.value?.sources || []);
const root = ref(null);
const navigation = computed(() => [
  "整体表现总览",
  ...blocks.value.map((block) => block.name),
  "引用源分析",
  "直接引用分析",
  "商品卡分析",
  "回复明细",
]);
const goToSection = (index) => {
  const sections = root.value.querySelectorAll(":scope > section");
  sections[index]?.scrollIntoView({ block: "start" });
};
const replies = ref(null);
const platform = ref("");
const selected = computed(
  () =>
    sources.value.find((item) => item.platform === platform.value) ||
    sources.value[0],
);
const sites = computed(() =>
  (selected.value?.sites || []).map((site) => [
    site.name,
    site.domain,
    site.count,
    site.share,
  ]),
);
const colors = ["#1da789", "#8296ba", "#e97756"];
const icons = {
  quality: DocumentChecked,
  exposure: Histogram,
  sentiment: PieChart,
};
const showReplies = (item) => replies.value.show(item);

watch(
  () => route.params.reportId,
  () => {
    platform.value = "";
    load();
  },
  { immediate: true },
);
</script>

<style scoped>
.report {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  color: #213753;
}

nav,
header,
.scope,
.metric {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

nav {
  justify-content: flex-start;
  padding: 14px 20px;
  background: white;
  border-radius: 12px;
}

nav .el-button {
  margin: 0;
}

.scope {
  justify-content: flex-start;
  gap: 16px 28px;
  margin: 12px 0 16px;
}

h1 {
  font-size: 24px;
  margin: 0;
}

.report :deep(section.module),
.report > section {
  padding: 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

.report :deep(h2) {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eaf0f8;
  font-size: 18px;
}

.report :deep(h2 .el-icon) {
  color: #3275ee;
  font-size: 19px;
}

h3 {
  margin: 22px 0 12px;
  font-size: 16px;
}

p {
  color: #464646;
  line-height: 1.75;
  margin: 10px 0 0;
}

.scores,
.low-list,
.metrics {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 224px), 1fr));
}

.scores > div,
.low-list button,
.metrics > div,
.advice {
  background: #f6f9fe;
  border-radius: 10px;
  padding: 16px;
}

.scores strong {
  display: block;
  font-size: 30px;
  margin: 8px 0;
  color: #285ee0;
}

.scores .total {
  background: linear-gradient(140deg, #2453ce, #477ff7);
  color: white;
}

.total strong {
  display: inline-block;
  font-size: 52px;
  color: white;
  margin: 16px 0;
}

.metric {
  margin-top: 6px;
  color: #546a87;
  font-size: 15px;
}

.metrics .metric {
  margin: 0 0 12px;
}

.metrics b {
  font-size: 20px;
  color: #213753;
}

.low-list button {
  font-size: 15px;
  border: 1px solid transparent;
  cursor: pointer;
  color: #536b8d;
  text-align: left;
}

.low-list button:hover {
  border-color: #86acf7;
}

.low-list b {
  float: right;
  color: #bd5029;
}

.question {
  display: block;
  margin: 12px 0;
  font-size: 16px;
  color: #192c48;
}

.link,
.advice b {
  color: #2459cc;
}

.report :deep(.el-table) {
  font-size: 16px;
  --el-table-header-bg-color: #f4f7fc;
  --el-table-header-text-color: #536b8d;
  --el-table-border-color: #eaf0f8;
}
</style>
