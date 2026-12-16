<template>
  <figure class="score-trend">
    <figcaption>{{ trend.title }}</figcaption>
    <div class="plot">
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
        :style="{ left: position(day) }"
        >{{ day.slice(5).replace("-", "/") }}</span
      >
      <template
        v-for="(line, index) in trend.series"
        :key="line.name"
      >
        <i
          v-for="point in line.points"
          :key="point.date"
          :title="point.date + ' ' + line.name + ' ' + point.value + ' 分'"
          :style="{
            left: position(point.date),
            bottom: point.value + '%',
            background: colors[index % colors.length],
          }"
        />
      </template>
    </div>
    <div class="legend">
      <span
        v-for="(line, index) in trend.series"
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
  ((Date.parse(date) - start.value) / (range.value || 1)) * 100 + "%";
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
