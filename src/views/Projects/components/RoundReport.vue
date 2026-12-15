<template>
  <section class="report">
    <header class="summary">
      <div class="summary-head">
        <h2>诊断概览</h2>
        <p>
          {{ report.questionCount }} 个问题 ·
          {{ report.platforms.length }} 个平台 · {{ report.total }} 条有效回答 ·
          {{ report.failed }} 次失败 · 每题每平台采样 {{ round.sampleTotal }} 次
          · 模拟数据
        </p>
      </div>
      <!-- 概览模块指标 -->
      <div class="metrics">
        <article
          v-for="metric in primary"
          :key="metric.key"
          :title="metric.note"
        >
          <ElIcon>
            <component :is="icons[metric.key]" />
          </ElIcon>
          <div>
            <span>{{ metric.label }}</span>
            <strong>{{ display(metric) }}</strong>
            <small
              v-if="metric.change"
              :class="{ up: metric.direction > 0, down: metric.direction < 0 }"
            >
              较第 {{ report.previous }} 轮 {{ metric.change }}
            </small>
            <small v-else>{{ metric.note }}</small>
          </div>
        </article>
      </div>
      <strong>{{ report.conclusion }}</strong>
    </header>

    <!-- 推荐表现与变化模块 -->
    <section class="module">
      <h2>
        <ElIcon><PieChart /></ElIcon>
        推荐表现与变化
      </h2>
      <div class="split">
        <div>
          <h3>自然提问的推荐分布</h3>
          <ReportRing
            v-if="report.natural"
            :items="report.distribution"
            caption="有效回答数"
          />
          <p v-else>本轮没有不点名的品类或场景问题。</p>
        </div>
        <div>
          <h3>各平台主动推荐率</h3>
          <div
            v-for="item in report.platforms"
            :key="item.key"
            class="bar-row"
          >
            <span>{{ item.key }}</span>
            <div class="track">
              <i :style="{ width: (item.recommend ?? 0) + '%' }"></i>
            </div>
            <b>{{ item.recommend === null ? "—" : item.recommend + "%" }}</b>
          </div>
        </div>
      </div>
      <ReportTable
        group="platforms"
        :report="report"
        @evidence="evidence = $event"
      />
      <h3>历史趋势</h3>
      <ReportTrend
        v-if="report.trend.length > 1"
        :trend="report.trend"
      />
      <p v-else>暂无可对比的历史轮次。请保持问题、平台和采样次数一致后复测。</p>
    </section>

    <!-- 竞品与消费场景模块 -->
    <section class="module">
      <h2>
        <ElIcon><Histogram /></ElIcon>
        竞品与消费场景
      </h2>
      <h3>
        竞品对比
        <ElTooltip placement="top">
          <template #content>
            <span class="competition-hint">
              按
              {{ report.representatives }}
              条自然提问的代表性回答统计，每题每平台取一条。同一回答可以出现多个品牌。
            </span>
          </template>
          <ElIcon class="hint-icon">
            <QuestionFilled />
          </ElIcon>
        </ElTooltip>
      </h3>
      <ReportCompetition
        :report="report"
        @evidence="evidence = $event"
      />
      <h3>
        问题与场景
        <ElTooltip placement="top">
          <template #content>
            <span class="competition-hint">
              点名问答不计入自然推荐，相关指标显示为
              —。点击查看可核对各平台原文。
            </span>
          </template>
          <ElIcon class="hint-icon">
            <QuestionFilled />
          </ElIcon>
        </ElTooltip>
      </h3>
      <ReportTable
        group="questions"
        :report="report"
        @evidence="evidence = $event"
      />
    </section>

    <!-- 品牌认知与引用来源模块 -->
    <section class="module">
      <h2>
        <ElIcon><DataAnalysis /></ElIcon>
        品牌认知与引用来源
      </h2>
      <div class="secondary">
        <article
          v-for="metric in secondary"
          :key="metric.key"
        >
          <span>{{ metric.label }}</span>
          <strong>{{ display(metric) }}</strong>
          <small>{{ metric.note }}</small>
          <small
            v-if="metric.change"
            :class="{ up: metric.direction > 0, down: metric.direction < 0 }"
          >
            较第 {{ report.previous }} 轮 {{ metric.change }}
          </small>
        </article>
      </div>
      <h3>引用来源</h3>
      <div :class="{ sources: report.sources.length }">
        <ReportRing
          v-if="report.sources.length"
          :items="report.sources"
          caption="引用次数"
        />
        <div>
          <ReportTable
            group="sources"
            :report="report"
            @evidence="evidence = $event"
          />
        </div>
      </div>
      <h3>认知偏差</h3>
      <ReportTable
        group="issues"
        :report="report"
        @evidence="evidence = $event"
      />
      <h3>优先处理的问题</h3>
      <div
        v-for="item in report.priorities"
        :key="item.title"
        class="priority"
      >
        <b :class="item.priority">{{ item.priority }}</b>
        <strong>{{ item.title }}</strong>
        <span>{{ item.text }}</span>
        <ElButton
          link
          type="primary"
          @click="evidence = item"
        >
          查看依据
        </ElButton>
      </div>
      <p v-if="!report.priorities.length">本轮未发现需要优先处理的问题。</p>
    </section>

    <!-- AI 回答原文模块 -->
    <section class="module">
      <h2>
        <ElIcon><Document /></ElIcon>
        AI 回答原文
      </h2>
      <MonitorResultTable
        show-question
        :rows="round.results"
      />
    </section>
    <ElDrawer
      :model-value="!!evidence"
      title="诊断依据 · 代表性回答"
      size="min(1100px, 94vw)"
      append-to-body
      destroy-on-close
      @close="evidence = null"
    >
      <MonitorResultTable
        v-if="evidence"
        show-question
        :rows="evidence.rows"
      />
    </ElDrawer>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElButton, ElDrawer, ElIcon, ElTooltip } from "element-plus";
import {
  DataAnalysis,
  Document,
  Histogram,
  Link,
  PieChart,
  QuestionFilled,
  TrendCharts,
  Trophy,
  View,
} from "@element-plus/icons-vue";
import MonitorResultTable from "../../../components/MonitorResultTable.vue";
import ReportCompetition from "./ReportCompetition.vue";
import ReportRing from "./ReportRing.vue";
import ReportTable from "./ReportTable.vue";
import ReportTrend from "./ReportTrend.vue";

/**
 * 单轮诊断报告
 * @param {Object} round - 诊断轮次，包含 report 与 results
 */
const props = defineProps({
  round: {
    type: Object,
    required: true,
  },
});

const icons = {
  mention: View,
  recommend: TrendCharts,
  first: Trophy,
  cite: Link,
};
const report = computed(() => props.round.report);
const primary = computed(() =>
  report.value.metrics.filter((item) => icons[item.key]),
);
const secondary = computed(() =>
  report.value.metrics.filter((item) => !icons[item.key]),
);
const evidence = ref(null);
const display = (metric) =>
  metric.value === null ? "—" : metric.value + metric.unit;
</script>

<style scoped>
.report {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  color: #213753;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  container-type: inline-size;
}

.summary,
.module {
  padding: 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

.summary {
  background:
    radial-gradient(ellipse at top right, #acd8ff88, transparent 64%),
    linear-gradient(110deg, #e2efff, #f1f6ff 65%, #e3f5ff);
  color: #204579;
}

h2,
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #162f51;
}

h2 {
  font-size: 16px;
}

h3 {
  margin: 20px 0 10px;
  font-size: 14px;
}

.module h2 {
  padding-bottom: 14px;
  border-bottom: 1px solid #eaf0f8;
  margin-bottom: 16px;
}

.module h2 .el-icon {
  color: #3275ee;
  font-size: 19px;
}

.hint-icon {
  color: #7b8ba6;
  font-size: 14px;
  cursor: help;
}

.competition-hint {
  display: block;
  max-width: 320px;
  line-height: 1.6;
}

.summary-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 16px;
}

.summary-head p {
  margin: 0;
  color: #49678f;
  text-align: right;
}

.metrics,
.secondary {
  display: grid;
  gap: 14px;
  margin: 12px 0;
}

.metrics {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.metrics article {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  background: #ffffffcb;
  border: 1px solid #fff;
  border-radius: 11px;
  box-shadow: 0 4px 12px #3e64900d;
}

.metrics .el-icon {
  flex: none;
  width: 36px;
  height: 36px;
  font-size: 21px;
  border-radius: 11px;
  color: white;
  background: linear-gradient(145deg, #48aafa, #2465e9);
}

.metrics article:nth-child(2) .el-icon {
  background: linear-gradient(145deg, #b594ff, #794de2);
}

.metrics article:nth-child(3) .el-icon {
  background: linear-gradient(145deg, #ffc171, #f28b42);
}

.metrics article:nth-child(4) .el-icon {
  background: linear-gradient(145deg, #40d6b8, #06a888);
}

.metrics strong,
.secondary strong {
  display: block;
  color: #132b4a;
  font-size: 24px;
  line-height: 1.5;
}

.secondary {
  grid-template-columns: repeat(3, 1fr);
  background: linear-gradient(110deg, #eff6ff, #f6f5ff);
  padding: 16px 0;
  border-radius: 10px;
}

.secondary article {
  padding: 0 20px;
}

.secondary article + article {
  border-left: 1px solid #dce5f6;
}

small,
p {
  font-size: 12px;
  color: #617696;
}

small {
  display: block;
}

.up {
  color: #008665;
}

.down {
  color: #c54a45;
}

.split,
.sources {
  display: grid;
  gap: 24px;
  align-items: center;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  margin-bottom: 18px;
}

.sources {
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
}

.split > div {
  align-self: stretch;
  min-width: 0;
  padding: 16px;
  background: #f8faff;
  border-radius: 10px;
}

.split h3 {
  margin-top: 0;
}

.bar-row {
  display: grid;
  grid-template-columns: 78px 1fr 48px;
  align-items: center;
  gap: 10px;
  margin: 20px 0;
}

.bar-row b {
  text-align: right;
}

.track,
.track i {
  display: block;
  height: 9px;
  border-radius: 9px;
  background: #e4ecfa;
}

.track i {
  background: linear-gradient(90deg, #377bf3, #27aaf1);
}

@container (max-width: 940px) {
  .metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sources,
  .split {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
}

@container (max-width: 530px) {
  .module,
  .summary,
  .metrics article {
    padding: 12px;
  }

  .metrics article {
    flex-direction: column;
    gap: 6px;
  }

  .secondary {
    grid-template-columns: 1fr;
  }

  .secondary article + article {
    border: 0;
  }
}

.priority {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #edf0f5;
}

.priority span {
  flex: 1 1 280px;
}

.priority b {
  padding: 1px 8px;
  background: #edf4ff;
  color: #3159ae;
  border-radius: 5px;
}

.priority .P0 {
  color: #b9363b;
  background: #fff0ef;
}

.priority .P1 {
  color: #a4550c;
  background: #fff5e5;
}
</style>
