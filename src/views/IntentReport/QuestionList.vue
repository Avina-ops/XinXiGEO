<template>
  <div class="question-list">
    <div class="tools">
      <h3 v-if="title">{{ title }}</h3>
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
        :label="questions.length === 50 ? '用户Top50问题' : '用户Top20问题'"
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
        width="90"
        sortable="custom"
        align="center"
        :sort-orders="['descending', 'ascending', null]"
      />
      <ElTableColumn
        label="提问词属性"
        min-width="180"
      >
        <template #default="{ row }">
          <span
            v-for="item in row.attributes"
            :key="item"
            class="attribute"
            :class="{ answer: item.startsWith('答案') }"
          >
            {{ item }}
          </span>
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
  title: {
    type: String,
    default: "",
  },
  questions: {
    type: Array,
    required: true,
  },
});
const expanded = ref(false);
const query = ref("");
const attribute = ref("");
const order = ref(null);
const attributes = computed(() => [
  ...new Set(props.questions.flatMap((row) => row.attributes)),
]);
const filtered = computed(() => {
  const term = query.value.trim().toLowerCase();
  const rows = props.questions.filter(
    (row) =>
      (row.text + (row.sourceUrl || "")).toLowerCase().includes(term) &&
      (!attribute.value || row.attributes.includes(attribute.value)),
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

watch([query, attribute, order], () => {
  expanded.value = false;
});
</script>

<style scoped>
.source {
  display: block;
  color: #315fc6;
  overflow-wrap: anywhere;
  font-size: 12px;
}

.tools {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

h3 {
  font-size: 17px;
  margin: 0 auto 0 0;
}

.more {
  padding-top: 8px;
  text-align: center;
}

.tools .el-input,
.tools .el-select {
  width: 175px;
}

.attribute {
  display: inline-block;
  margin: 2px 5px 2px 0;
  padding: 0 7px;
  border-radius: 5px;
  font-size: 12px;
  background: #eef4ff;
  color: #305db9;
}

.answer {
  color: #127668;
  background: #eaf8f5;
}
</style>
