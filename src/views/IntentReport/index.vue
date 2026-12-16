<template>
  <article class="report">
    <header>
      <div>
        <h1>传祺M8 AI 用户意图洞察报告</h1>
        <p>2026-12-14　·　202612 Top50 版本　·　火山引擎示例数据</p>
      </div>
      <ElButton
        :icon="Back"
        @click="$router.push('/intent-reports')"
      >
        返回洞察报告列表
      </ElButton>
    </header>

    <section>
      <h2>
        <ElIcon><Document /></ElIcon>
        报告说明
      </h2>
      <p>
        本报告为品牌数字化需求洞察分析载体。以品牌种子词、产品词、竞品词、行业词为基础输入，
        匹配关联用户问题并完成分类聚合，帮助品牌捕捉用户核心关切，挖掘内容、营销和产品机会。
      </p>
      <dl>
        <dt>分析对象</dt>
        <dd>
          2026-12-14 至 2026-12-14
          期间，围绕品牌数字化需求洞察分析相关种子词触发的用户提问集合。
        </dd>
        <dt>分析目标</dt>
        <dd>
          识别用户在品牌数字化需求洞察分析场景下的核心关注点，判断高频需求集中在哪些方向，
          并为后续内容供给、策略优化和产品能力建设提供依据。
        </dd>
      </dl>
    </section>

    <section>
      <h2>
        <ElIcon><Collection /></ElIcon>
        分析范围与种子词
      </h2>
      <dl>
        <template
          v-for="group in report.rangeWords"
          :key="group.label"
        >
          <dt>{{ group.label }}</dt>
          <dd>{{ group.words.join("、") }}</dd>
        </template>
        <dt>日期分布</dt>
        <dd>本次查询日期数据范围为 2026-12-14 至 2026-12-14</dd>
      </dl>
    </section>

    <section>
      <h2>
        <ElIcon><ChatLineSquare /></ElIcon>
        1.1 用户问题 Top50
      </h2>
      <QuestionList :questions="report.hot" />
    </section>

    <section
      v-for="part in sections"
      :key="part.number"
    >
      <h2>
        <ElIcon><component :is="part.icon" /></ElIcon>
        {{ part.number }} {{ part.title }}
      </h2>
      <p>展开行查看对应的用户问题 Top20</p>
      <ElTable
        :data="part.groups"
        row-key="name"
      >
        <ElTableColumn type="expand">
          <template #default="{ row, $index }">
            <div class="detail">
              <QuestionList
                :title="
                  part.number +
                  '.' +
                  ($index + 1) +
                  ' ' +
                  row.name +
                  ' — ' +
                  row.share.toFixed(1) +
                  '%'
                "
                :questions="row.questions"
              />
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn
          v-if="part.seed"
          type="index"
          label="排名"
          width="68"
        />
        <ElTableColumn
          :label="part.seed ? '种子词' : '主题类型'"
          prop="name"
          min-width="165"
        />
        <ElTableColumn
          label="占比"
          min-width="160"
        >
          <template #default="{ row }">
            <div class="share">
              {{ row.share.toFixed(1) }}%
              <span>
                <i
                  :style="{
                    width: (row.share / part.groups[0].share) * 100 + '%',
                  }"
                />
              </span>
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn
          v-if="part.seed"
          label="核心意图归纳"
          prop="intent"
          min-width="160"
        />
      </ElTable>
    </section>
    <footer>
      原报告由火山引擎市场洞察 Agent 生成，请谨慎鉴别。
      热度为原报告指标，不代表实际搜索次数。
    </footer>
  </article>
</template>

<script setup>
import {
  Back,
  ChatLineSquare,
  Collection,
  Document,
  Histogram,
  PieChart,
} from "@element-plus/icons-vue";
import { ElButton, ElIcon, ElTable, ElTableColumn } from "element-plus";
import report from "../../mocks/intentM8.json";
import QuestionList from "./QuestionList.vue";

const sections = [
  {
    number: "1.2",
    icon: Histogram,
    title: "种子词维度聚类：用户问题在种子词 Top15 分布",
    groups: report.seeds,
    seed: true,
  },
  {
    number: "1.3",
    icon: PieChart,
    title: "用户问题：总主题分布",
    groups: report.topics,
    seed: false,
  },
];
</script>

<style scoped>
.report {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  color: #213753;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

h1 {
  margin: 0;
  font-size: 22px;
}

section {
  padding: 20px;
  border: 1px solid #e3ebf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px #23497408;
}

h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eaf0f8;
  color: #162f51;
  font-size: 16px;
}

h2 .el-icon {
  color: #3275ee;
  font-size: 19px;
}

p,
dl,
footer {
  margin: 8px 0 0;
  font-size: 14px;
  color: #60718a;
  line-height: 1.85;
}

dl {
  display: grid;
  grid-template-columns: 82px 1fr;
  gap: 6px 12px;
}

dt {
  color: #243a59;
  font-weight: 500;
}

dd {
  margin: 0;
}

.report :deep(.el-table) {
  margin-top: 14px;
  --el-table-header-bg-color: #f6f8fc;
  --el-table-header-text-color: #455976;
  --el-table-border-color: #edf1f6;
}

.share {
  display: grid;
  grid-template-columns: 54px minmax(0, 180px);
  align-items: center;
  font-variant-numeric: tabular-nums;
}

.share span,
.share i {
  display: block;
  height: 5px;
  border-radius: 5px;
  background: #edf2ff;
}

.share i {
  background: #608af2;
}

.detail {
  padding: 12px 24px;
  background: #fafcff;
}

footer {
  margin-top: 0;
  text-align: center;
}
</style>
