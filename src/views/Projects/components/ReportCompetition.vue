<template>
  <template v-if="report.competitors.length">
    <div class="legend">
      <span
        v-for="metric in metrics"
        :key="metric.field"
      >
        <i :style="{ backgroundColor: metric.color }"></i>
        {{ metric.label }}
      </span>
    </div>
    <!-- 竞品与消费场景模块 -->
    <div class="comparison">
      <article
        v-for="brand in report.competitors"
        :key="brand.name"
      >
        <div class="bars">
          <div
            v-for="metric in metrics"
            :key="metric.field"
            :style="{
              height: brand[metric.field] + '%',
              backgroundColor: metric.color,
            }"
            :title="metric.label + ' ' + brand[metric.field] + '%'"
          >
            <span>{{ brand[metric.field] }}%</span>
          </div>
        </div>
        <strong>
          {{ brand.name }}
          <small v-if="brand.own">本品牌</small>
        </strong>
        <span>平均顺位 {{ brand.rank ?? "—" }}</span>
        <p>{{ brand.reason }}</p>
        <ElButton
          link
          type="primary"
          :disabled="!brand.rows.length"
          @click="emit('evidence', brand)"
        >
          查看 {{ brand.rows.length }} 条回答
        </ElButton>
      </article>
    </div>
  </template>
  <p v-else>暂无自然提问的竞品样本。</p>
</template>

<script setup>
import { ElButton } from "element-plus";

/**
 * 竞品对比模块
 * @param {Object} report - 单轮报告数据
 * @param {Array} report.competitors - 竞品样本
 * @param {string} report.competitors[].name - 竞品名称
 * @param {boolean} report.competitors[].own - 是否本品牌
 * @param {string} report.competitors[].reason - 推荐原因
 * @param {number} report.competitors[].rank - 平均顺位
 * @param {Array} report.competitors[].rows - 代表性回答
 */
defineProps({
  report: {
    type: Object,
    required: true,
  },
});
const emit = defineEmits(["evidence"]);
const metrics = [
  { field: "mention", label: "提及率", color: "#4189ef" },
  { field: "recommend", label: "主动推荐率", color: "#22ba99" },
  { field: "first", label: "首推率", color: "#ffa65b" },
];
</script>

<style scoped>
p {
  margin: 4px 0 8px;
  color: #62748e;
  font-size: 12px;
}

.legend,
.bars,
.comparison {
  display: flex;
  justify-content: center;
}

.legend {
  gap: 20px;
  font-size: 12px;
}

.legend i {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 3px;
  border-radius: 2px;
}

.comparison {
  justify-content: flex-start;
  padding: 28px 0 8px;
  overflow-x: auto;
}

article {
  flex: 1 0 176px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.bars {
  align-items: flex-end;
  gap: 24px;
  width: 100%;
  height: 152px;
  margin-bottom: 10px;
  background: repeating-linear-gradient(#e8eef7 0 1px, transparent 1px 25%);
  border-bottom: 1px solid #dce6f4;
}

.bars div {
  width: 22px;
  border-radius: 4px 4px 0 0;
  position: relative;
}

.bars span {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
}

small {
  color: #3169db;
  background: #eef4ff;
  padding: 2px 5px;
  border-radius: 4px;
}

article p {
  flex: 1;
  padding: 0 12px;
}
</style>
