<template>
  <div class="question-list">
    <div
      v-if="!externalFilter"
      class="tools"
    >
      <ElInput
        v-model="query"
        :prefix-icon="Search"
        placeholder="搜索当前榜单"
        clearable
      />
      <ElSelect
        v-model="attribute"
        placeholder="提问词属性"
        clearable
      >
        <ElOption
          v-for="item in attributes"
          :key="item"
          :label="item"
          :value="item"
        />
      </ElSelect>
    </div>
    <ElTable
      :data="visibleRows"
      @sort-change="changeSort"
      row-key="rank"
      empty-text="暂无匹配问题，请调整搜索词或属性"
    >
      <ElTableColumn
        label="序号"
        prop="rank"
        width="64"
        align="center"
      />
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
      v-if="filtered.length > 10"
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
            : "查看更多（剩余 " + (filtered.length - 10) + " 条）"
        }}
      </ElButton>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import {
  ElButton,
  ElInput,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn,
} from "element-plus";

const props = defineProps({
  questions: {
    type: Array,
    required: true,
  },
  externalFilter: Boolean,
  filterQuery: {
    type: String,
    default: "",
  },
  filterAttribute: {
    type: String,
    default: "",
  },
});

const expanded = ref(false);
const query = ref("");
const attribute = ref("");
const order = ref(null);
const attributes = computed(() => [
  ...new Set(props.questions.flatMap((row) => row.attributes)),
]);
const effectiveQuery = computed(() =>
  props.externalFilter ? props.filterQuery : query.value,
);
const effectiveAttribute = computed(() =>
  props.externalFilter ? props.filterAttribute : attribute.value,
);
const filtered = computed(() => {
  const term = effectiveQuery.value.trim().toLowerCase();
  const rows = props.questions.filter(
    (row) =>
      (row.text + (row.sourceUrl || "")).toLowerCase().includes(term) &&
      (!effectiveAttribute.value ||
        row.attributes.includes(effectiveAttribute.value)),
  );
  if (!order.value) return rows;
  const direction = order.value === "ascending" ? 1 : -1;
  return rows.sort((a, b) => direction * (a.heat - b.heat));
});

const visibleRows = computed(() =>
  expanded.value ? filtered.value : filtered.value.slice(0, 10),
);

const changeSort = (sort) => {
  order.value = sort.order;
};

watch([effectiveQuery, effectiveAttribute, order], () => {
  expanded.value = false;
});
</script>

<style scoped src="./questions.css"></style>
