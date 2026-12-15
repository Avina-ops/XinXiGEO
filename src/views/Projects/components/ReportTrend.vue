<template>
  <!-- 趋势折线图 -->
  <figure
    v-if="series.length"
    class="trend"
    aria-label="各轮推荐与官网引用趋势"
  >
    <figcaption>
      <span
        v-for="line in series"
        :key="line.label"
        :style="{ '--color': line.color }"
      >
        {{ line.label }}
      </span>
    </figcaption>
    <div class="viewport">
      <div
        class="plot"
        :style="{ minWidth: trend.length * 76 + 'px' }"
      >
        <div
          v-for="tick in [100, 75, 50, 25, 0]"
          :key="tick"
          class="grid-line"
          :style="{ top: 100 - tick + '%' }"
        >
          <span>{{ tick }}%</span>
        </div>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            v-for="line in series"
            :key="line.label"
            :points="line.points"
            :stroke="line.color"
            vector-effect="non-scaling-stroke"
            stroke-width="2.5"
            fill="none"
          />
        </svg>
        <div
          v-for="(point, index) in trend"
          :key="point.round"
          class="point"
          :style="{ left: x(index) + '%' }"
        >
          <span>第 {{ point.round }} 轮</span>
          <i
            v-for="line in series"
            :key="line.label"
            :style="{
              bottom: line.values[index] + '%',
              borderColor: line.color,
            }"
          >
          </i>
          <div class="values">
            <div
              v-for="line in series"
              :key="line.label"
            >
              {{ line.label }} <b>{{ line.values[index] }}%</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  </figure>

  <!-- 明细数值表格 -->
  <div
    v-if="trend.length > 1"
    class="scroll"
  >
    <table>
      <thead>
        <tr>
          <th>监测轮次</th>
          <th
            v-for="metric in columns"
            :key="metric.key"
          >
            {{ metric.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="point in trend"
          :key="point.round"
        >
          <td>第 {{ point.round }} 轮</td>
          <td
            v-for="metric in point.metrics"
            :key="metric.key"
          >
            {{ display(metric) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from "vue";

/**
 * 推荐指标趋势图与明细表
 * @param {Array} trend - 各轮指标数据
 */
const props = defineProps({
  trend: {
    type: Array,
    required: true,
  },
});

const colors = {
  mention: "#3466ed",
  recommend: "#0caa93",
  first: "#8760e9",
  cite: "#e69427",
};

const columns = computed(() => props.trend[0]?.metrics || []);

/** 指标值转为展示文案 */
const display = (metric) =>
  metric.value === null ? "—" : metric.value + metric.unit;

const x = (index) => (100 * index) / (props.trend.length - 1);

const series = computed(() =>
  props.trend[0].metrics.flatMap(({ key, label }, index) => {
    if (!colors[key]) return [];
    const values = props.trend.map((point) => point.metrics[index].value);
    if (values.some((value) => value === null)) return [];
    return [
      {
        label,
        color: colors[key],
        values,
        points: values.map((value, i) => x(i) + "," + (100 - value)).join(" "),
      },
    ];
  }),
);
</script>

<style scoped>
.trend {
  min-width: 0;
  margin: 0;
  font-size: 12px;
  color: #526583;
}

figcaption {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 22px;
}

figcaption span::before {
  display: inline-block;
  width: 14px;
  height: 3px;
  border-radius: 3px;
  margin: 0 6px 3px 0;
  background: var(--color);
  content: "";
}

.viewport {
  overflow-x: auto;
  padding: 24px 32px 42px 52px;
}

.plot {
  position: relative;
  height: 180px;
}

.grid-line,
svg,
.point {
  position: absolute;
  width: 100%;
}

.grid-line {
  border-top: 1px dashed #dfe7f4;
}

.grid-line span {
  position: absolute;
  right: calc(100% + 10px);
  transform: translateY(-50%);
  white-space: nowrap;
  line-height: 1;
}

svg {
  height: 100%;
  overflow: visible;
}

.point {
  top: 0;
  bottom: 0;
  width: 44px;
  transform: translateX(-50%);
  text-align: center;
}

.point span {
  position: absolute;
  inset: calc(100% + 10px) 0 auto;
  white-space: nowrap;
}

.point i {
  position: absolute;
  left: 50%;
  width: 9px;
  height: 9px;
  background: white;
  border: 2px solid;
  border-radius: 50%;
  transform: translate(-50%, 50%);
}

.values {
  display: none;
  position: absolute;
  top: 30px;
  left: 75%;
  width: 146px;
  padding: 10px;
  border-radius: 8px;
  background: #1e3352;
  color: white;
  text-align: left;
  line-height: 2;
  pointer-events: none;
}

.point:last-child .values {
  right: 75%;
  left: auto;
}

.point:hover {
  z-index: 1;
}

.point:hover .values {
  display: block;
}

.values b {
  float: right;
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
  padding: 9px 12px;
  border-bottom: 1px solid #e9eef6;
}

th {
  background: #f5f8fc;
  color: #516783;
}
</style>
