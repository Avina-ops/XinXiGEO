<template>
  <div class="question-list">
    <ElTable
      :data="visibleRows"
      @sort-change="changeSort"
      row-key="rank"
      empty-text="暂无匹配问题，请调整搜索词或属性"
    >
      <ReportRankColumn use-rank />
      <ElTableColumn
        :label="'用户Top' + questions.length + '问题'"
        min-width="230"
      >
        <template #default="{ row }">
          {{ row.text }}
          <a
            v-if="row.sourceUrl"
            class="source"
            :href="row.sourceUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ row.sourceUrl }}
          </a>
        </template>
      </ElTableColumn>
      <ElTableColumn
        label="热度"
        prop="heat"
        width="100"
        sortable="custom"
        align="center"
        :sort-orders="['descending', 'ascending', null]"
      />
      <ElTableColumn
        label="提问词属性"
        min-width="360"
      >
        <template #default="{ row }">
          <div class="attributes">
            <span
              v-for="item in row.attributes"
              :key="item"
              class="attribute"
              :class="{ answer: item.startsWith('答案') }"
            >
              {{ item }}
            </span>
          </div>
        </template>
      </ElTableColumn>
    </ElTable>
    <div
      v-if="filtered.length > limit"
      class="more"
    >
      <ElButton
        type="primary"
        text
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{
          expanded
            ? "收起"
            : "查看更多（剩余 " + (filtered.length - limit) + " 条）"
        }}
      </ElButton>
    </div>
  </div>
</template>

<script setup>
import ReportRankColumn from "../../components/ReportRankColumn.vue";
import { computed, ref, watch } from "vue";
import { ElButton, ElTable, ElTableColumn } from "element-plus";

const props = defineProps({
  questions: {
    type: Array,
    required: true,
  },
  filterQuery: {
    type: String,
    default: "",
  },
  filterAttribute: {
    type: String,
    default: "",
  },
  // 收起状态下展示的行数
  limit: {
    type: Number,
    default: 10,
  },
});

const expanded = ref(false);
const order = ref(null);
const filtered = computed(() => {
  const term = props.filterQuery.trim().toLowerCase();
  const rows = props.questions.filter(
    (row) =>
      (row.text + (row.sourceUrl || "")).toLowerCase().includes(term) &&
      (!props.filterAttribute ||
        row.attributes.includes(props.filterAttribute)),
  );
  if (!order.value) return rows;
  const direction = order.value === "ascending" ? 1 : -1;
  return rows.sort((a, b) => direction * (a.heat - b.heat));
});

const visibleRows = computed(() =>
  expanded.value ? filtered.value : filtered.value.slice(0, props.limit),
);

const changeSort = (sort) => {
  order.value = sort.order;
};

watch([() => props.filterQuery, () => props.filterAttribute, order], () => {
  expanded.value = false;
});
</script>

<style scoped src="./questions.css"></style>
