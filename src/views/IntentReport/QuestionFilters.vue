<template>
  <div class="section-tools">
    <ElInput
      v-model="query"
      :prefix-icon="Search"
      placeholder="搜索当前榜单"
      clearable
    />
    <ElSelect
      v-model="attribute"
      placeholder="提问词属性"
      value-on-clear=""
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
</template>

<script setup>
import { Search } from "@element-plus/icons-vue";
import { ElInput, ElOption, ElSelect } from "element-plus";

defineProps({
  attributes: {
    type: Array,
    required: true,
  },
});
const query = defineModel("query", {
  type: String,
  required: true,
});
const attribute = defineModel("attribute", {
  type: String,
  required: true,
});
</script>

<style scoped>
.section-tools {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  margin-left: auto;
  gap: 10px;
}

.section-tools .el-input,
.section-tools .el-select {
  width: 175px;
}
</style>
