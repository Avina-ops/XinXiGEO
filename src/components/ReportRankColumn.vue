<template>
  <ElTableColumn
    :label="useRank ? '序号' : '排名'"
    width="68"
    align="center"
  >
    <template #default="{ row, $index }">
      <span
        class="report-rank"
        :data-rank="useRank ? row.rank : $index + 1"
        >{{ useRank ? row.rank : $index + 1 }}</span
      >
    </template>
  </ElTableColumn>
</template>

<script setup>
import { ElTableColumn } from "element-plus";

// 问题榜单按接口原始序号展示，筛选或排序后仍保留原排名。
defineProps({
  useRank: Boolean,
});
</script>
