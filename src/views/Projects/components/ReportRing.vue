<template>
  <!-- 环图与占比图例 -->
  <figure class="ring-chart">
    <div
      class="ring"
      :style="{ background: gradient }"
    >
      <strong>{{ total }}</strong>
      <span>{{ caption }}</span>
    </div>
    <figcaption>
      <div
        v-for="(item, index) in items"
        :key="item.name"
      >
        <i :style="{ background: palette[index % palette.length] }"></i>
        <span>{{ item.name }}</span>
        <b>{{ item.count }}</b>
        <span>{{ ((100 * item.count) / total).toFixed(1) }}%</span>
      </div>
    </figcaption>
  </figure>
</template>

<script setup>
import { computed } from "vue";

/**
 * 占比环图
 * @param {Array} items - 各分段名称与数量
 * @param {String} caption - 环心总量说明
 */
const props = defineProps({
  items: {
    type: Array,
    required: true,
  },
  caption: {
    type: String,
    required: true,
  },
});

const palette = [
  "#4384f5",
  "#21bf9c",
  "#ffb354",
  "#9571ed",
  "#23b9d6",
  "#f47885",
];
const total = computed(() =>
  props.items.reduce((sum, item) => sum + item.count, 0),
);
const gradient = computed(() => {
  let end = 0;
  const segments = props.items.map((item, index) => {
    const start = end;
    end += (100 * item.count) / total.value;
    return palette[index % palette.length] + " " + start + "% " + end + "%";
  });
  return "conic-gradient(" + segments.join(",") + ")";
});
</script>

<style scoped>
.ring-chart {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-evenly;
  gap: 18px;
  margin: 0;
  padding: 14px 0;
  font-variant-numeric: tabular-nums;
}

.ring {
  position: relative;
  display: grid;
  place-items: center;
  align-content: center;
  width: 144px;
  height: 144px;
  border-radius: 50%;
  isolation: isolate;
}

.ring::before {
  position: absolute;
  inset: 16px;
  border-radius: 50%;
  background: white;
  content: "";
  z-index: -1;
}

.ring strong {
  font-size: 25px;
  line-height: 1.3;
}

figcaption {
  flex: 1 1 195px;
  max-width: 350px;
}

figcaption div {
  display: grid;
  align-items: center;
  grid-template-columns: 8px 1fr auto 52px;
  gap: 10px;
  padding: 5px 0;
}

i {
  height: 8px;
  border-radius: 50%;
}

.ring span,
figcaption span:last-child {
  color: #667b98;
  font-size: 12px;
  text-align: right;
}
</style>
