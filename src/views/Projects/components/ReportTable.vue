<template>
  <p v-if="moduleInfo.note || group === 'issues'">
    {{ moduleInfo.note }}
    <span v-if="group === 'issues'">
      本轮核验 {{ report.checked }} 项，发现 {{ report.issues.length }} 处偏差。
    </span>
  </p>

  <!-- 按模块渲染明细列与依据入口 -->
  <div
    v-if="report[group].length"
    class="scroll"
  >
    <table>
      <thead>
        <tr>
          <th
            v-for="col in moduleInfo.columns"
            :key="col.field"
          >
            {{ col.label }}
          </th>
          <th>回答依据</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in report[group]"
          :key="item.key"
        >
          <td
            v-for="col in moduleInfo.columns"
            :key="col.field"
            :class="{ wide: col.wrap }"
          >
            <template v-if="col.percent && item[col.field] != null">
              <div class="rate">
                <i :style="{ width: item[col.field] + '%' }"></i>
                <span>{{ item[col.field] }}%</span>
              </div>
            </template>
            <a
              v-else-if="col.field === 'name' && /^https?:\/\//i.test(item.url)"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ item.name }} ↗
            </a>
            <template v-else>
              {{ item[col.field] === "" ? "—" : (item[col.field] ?? "—") }}
            </template>
          </td>
          <td>
            <ElButton
              link
              type="primary"
              :disabled="!item.rows.length"
              @click="emit('evidence', item)"
            >
              查看 {{ item.rows.length }} 条
            </ElButton>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else>{{ moduleInfo.empty }}</p>
</template>

<script setup>
import { computed } from "vue";
import { ElButton } from "element-plus";

/**
 * 报告明细表格
 * @param {Object} report - 单轮报告数据
 * @param {String} group - 表格模块：platforms / questions / sources / issues
 */
const props = defineProps({
  report: {
    type: Object,
    required: true,
  },
  group: {
    type: String,
    required: true,
  },
});
const emit = defineEmits(["evidence"]);

const rates = [
  { field: "mention", label: "提及率", percent: true },
  { field: "recommend", label: "主动推荐率", percent: true },
  { field: "first", label: "首推率", percent: true },
];
const rank = { field: "rank", label: "平均顺位" };
const cite = { field: "cite", label: "官网引用率", percent: true };
const samples = { field: "samples", label: "有效回答" };
const issues = { field: "issues", label: "偏差数" };
const sections = [
  {
    key: "platforms",
    note: "",
    columns: [
      { field: "key", label: "AI 平台" },
      samples,
      { field: "total", label: "自然提问" },
      ...rates,
      rank,
      cite,
      issues,
    ],
    empty: "本轮没有平台数据。",
  },
  {
    key: "questions",
    note: "",
    columns: [
      { field: "intent", label: "提问意图" },
      { field: "question", label: "用户问题", wrap: true },
      samples,
      ...rates,
      { field: "rivals", label: "回答涉及竞品", wrap: true },
      issues,
    ],
    empty: "本轮没有可统计的问题。",
  },
  {
    key: "sources",
    note: "按代表性回答统计来源出现次数。仅在平台提供网址时显示可访问的链接。",
    columns: [
      { field: "type", label: "来源类型" },
      { field: "name", label: "来源名称", wrap: true },
      { field: "count", label: "引用次数" },
      { field: "platforms", label: "引用平台", wrap: true },
      { field: "rivals", label: "同一回答涉及的竞品", wrap: true },
    ],
    empty: "本轮未提供可追踪的引用来源。",
  },
  {
    key: "issues",
    note: "以确认的产品资料为准，逐项核对代表性回答中的规格和参数。",
    columns: [
      { field: "platform", label: "平台" },
      { field: "question", label: "用户问题", wrap: true },
      { field: "label", label: "偏差项" },
      { field: "actual", label: "AI 回答", wrap: true },
      { field: "expected", label: "已确认资料", wrap: true },
    ],
    empty: "暂无偏差记录。",
  },
];
const moduleInfo = computed(() =>
  sections.find((item) => item.key === props.group),
);
</script>

<style scoped>
p {
  margin: 0 0 10px;
  font-size: 12px;
  color: #62748e;
}

.scroll {
  overflow-x: auto;
}

table {
  border-collapse: collapse;
  width: 100%;
  text-align: left;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

th,
td {
  padding: 9px 10px;
  border-bottom: 1px solid #e9eef6;
}

th {
  background: #f5f8fc;
  color: #516783;
}

.wide {
  min-width: 148px;
  max-width: 340px;
  white-space: normal;
}

a {
  color: #2458d6;
}

.rate {
  position: relative;
  width: 74px;
  padding: 3px 8px;
  background: #f6f8fc;
  border-radius: 5px;
  overflow: hidden;
}

.rate i {
  position: absolute;
  inset: 0;
  background: #dce9ff;
}

.rate span {
  position: relative;
}
</style>
