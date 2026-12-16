<template>
  <ElTable
    :data="rows"
    :row-key="rowKey"
  >
    <ElTableColumn
      type="index"
      label="排名"
      width="68"
    />
    <ElTableColumn
      v-for="(label, index) in labels"
      :key="label"
      :label="label"
      :min-width="label === '域名' ? 225 : index === 0 ? 154 : 106"
    >
      <template #default="{ row }">
        <span :class="{ target: row[0] === target }">{{ row[index] }}</span>
      </template>
    </ElTableColumn>
  </ElTable>
</template>

<script setup>
import { ElTable, ElTableColumn } from "element-plus";

const props = defineProps({
  target: String,
  labels: {
    type: Array,
    required: true,
  },
  rows: {
    type: Array,
    required: true,
  },
});
const rowKey = (row) => (props.labels[1] === "域名" ? row[1] : row[0]);
</script>

<style scoped>
.target {
  color: #2459cc;
  font-weight: 600;
}
</style>
