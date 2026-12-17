<template>
  <figure class="score-trend">
    <figcaption>
      {{ trend.title }}
      <small v-if="trend.note">{{ trend.note }}</small>
    </figcaption>
    <p v-if="!series.some((line) => line.points.length)">暂无趋势数据</p>
    <div
      v-else
      class="plot"
    >
      <span
        v-for="tick in [100, 80, 60, 40, 20, 0]"
        :key="tick"
        class="tick"
        :style="{ bottom: tick + '%' }"
      >
        {{ tick }}
      </span>
      <span
        v-for="day in dates"
        :key="day"
        class="day"
        :style="{ left: position(day) + '%' }"
        >{{ day.slice(5).replace("-", "/") }}</span
      >
      <svg
        class="lines"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polyline
          v-for="(line, index) in series"
          :key="line.name"
          :points="line.coordinates"
          :stroke="colors[index % colors.length]"
          fill="none"
          stroke-width="2"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <template
        v-for="(line, index) in series"
        :key="line.name"
      >
        <i
          v-for="point in line.points"
          :key="point.date"
          :title="point.date + ' ' + line.name + ' ' + point.value + ' 分'"
          :style="{
            left: position(point.date) + '%',
            bottom: point.value + '%',
            background: colors[index % colors.length],
          }"
        />
      </template>
    </div>
    <div class="legend">
      <span
        v-for="(line, index) in series"
        :key="line.name"
      >
        <i :style="{ background: colors[index % colors.length] }" />
        {{ line.name }} {{ line.points.at(-1)?.value ?? "—" }}
      </span>
    </div>
  </figure>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  trend: {
    type: Object,
    required: true,
  },
});
const colors = ["#3266ed", "#11a18a", "#ed9a28", "#dc4984", "#855ae0"];
const start = computed(() => Date.parse(props.trend.start));
const range = computed(() => Date.parse(props.trend.end) - start.value);
const position = (date) =>
  ((Date.parse(date) - start.value) / (range.value || 1)) * 100;
const series = computed(() =>
  props.trend.series.map((line) => {
    const points = [...line.points].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    return {
      name: line.name,
      points,
      coordinates: points
        .map((point) => [position(point.date), 100 - point.value].join(","))
        .join(" "),
    };
  }),
);
const dates = computed(() => {
  const labels = [];
  const day = 86400000;
  for (let offset = 0; offset < range.value - day; offset += 3 * day) {
    labels.push(new Date(start.value + offset).toISOString().slice(0, 10));
  }
  return [...labels, props.trend.end];
});
</script>

<style scoped src="./trend.css"></style>
