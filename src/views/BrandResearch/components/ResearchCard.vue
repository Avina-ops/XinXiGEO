<template>
  <!-- 品牌诊断信息卡片 -->
  <article class="research-card">
    <StageHeader
      title="品牌诊断信息"
      :icon="Search"
      :confirmed="confirmed"
    />
    <ElForm
      label-position="top"
      :disabled="busy || confirmed"
      @submit.prevent="submit"
    >
      <ElFormItem
        label="品牌名称"
        required
      >
        <ElInput
          v-model.trim="form.brandName"
          placeholder="请输入品牌名称"
        />
      </ElFormItem>
      <ElFormItem label="品牌描述">
        <ElInput
          v-model="form.brandDescription"
          type="textarea"
          :autosize="{ minRows: 3 }"
        />
      </ElFormItem>
      <ElFormItem
        v-for="field in keywords"
        :key="field.key"
        :label="field.label"
        :required="field.key === 'brandKeywords'"
      >
        <ElInputTag
          v-model="form[field.key]"
          :class="`keyword-tag--${field.key}`"
          :placeholder="form[field.key].length ? '' : '输入后按回车添加'"
          :validate-event="false"
        />
      </ElFormItem>
      <ElFormItem label="查询日期">
        <ElDatePicker
          v-model="form.queryDate"
          :clearable="false"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择查询日期"
        />
      </ElFormItem>
      <ElButton
        v-if="!confirmed && !busy"
        type="primary"
        native-type="submit"
        :loading="busy"
      >
        确认信息，进入诊断问句 →
      </ElButton>
    </ElForm>
  </article>
</template>

<script setup>
import { Search } from "@element-plus/icons-vue";
import StageHeader from "./StageHeader.vue";
import { reactive, watch } from "vue";
import {
  ElButton,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputTag,
  ElMessage,
} from "element-plus";

const props = defineProps({
  profile: {
    type: Object,
    required: true,
  },
  busy: Boolean,
  confirmed: Boolean,
});
const emit = defineEmits(["change", "confirm"]);
const keywords = [
  {
    key: "brandKeywords",
    label: "品牌词",
  },
  {
    key: "productKeywords",
    label: "商品词",
  },
  {
    key: "industryKeywords",
    label: "行业核心词",
  },
];
const form = reactive({
  ...props.profile,
  brandKeywords: [...props.profile.brandKeywords],
  productKeywords: [...props.profile.productKeywords],
  industryKeywords: [...props.profile.industryKeywords],
});

const submit = () => {
  if (props.busy || props.confirmed) return;
  if (!form.brandName.trim()) return ElMessage.warning("请输入品牌名称");
  for (const { key } of keywords) {
    const words = form[key].map((word) => word.trim()).filter(Boolean);
    form[key] = [...new Set(words)];
  }
  if (!form.brandKeywords.length)
    return ElMessage.warning("请至少添加一个品牌词");
  emit("confirm", { ...form });
};

watch(form, () => emit("change", { ...form }));
</script>

<style scoped>
.research-card {
  --divider: #edf1f7;
  --surface: #f4f6fa;
  min-width: 0;
  border: 1px solid var(--divider);
  border-radius: 14px;
  background: #fff;
  color: var(--insight-text);
}

.research-card :deep(.el-form) {
  padding: 6px 19px;
  --el-disabled-bg-color: var(--surface);
  --el-disabled-text-color: var(--insight-muted);
}

.research-card :deep(.el-form-item) {
  margin: 0;
  padding: 16px 0;
}

.research-card :deep(.el-form-item + .el-form-item) {
  border-top: 1px solid var(--divider);
}

.research-card :deep(.el-form-item__label) {
  margin-bottom: 8px;
  color: var(--insight-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 19px;
}

.research-card :deep(.el-form-item__content) {
  min-width: 0;
  line-height: normal;
}

.research-card :deep(.el-input__wrapper) {
  min-height: 40px;
  padding: 0 13px;
  border-radius: 9px;
  background: #fff;
  box-shadow: inset 0 0 0 1px #e3eaf4;
  font-size: 14px;
}

.research-card :deep(.el-input__inner),
.research-card :deep(.el-textarea__inner) {
  color: var(--insight-text);
}

.research-card :deep(.el-textarea__inner) {
  padding: 14px 15px;
  border-radius: 9px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px #e9eef6;
  font-size: 14px;
  line-height: 1.7;
}

.research-card :deep(.el-input__wrapper.is-focus),
.research-card :deep(.el-textarea__inner:focus),
.research-card :deep(.el-date-editor.is-focus .el-input__wrapper) {
  box-shadow: inset 0 0 0 1px #7097ff;
}

.research-card :deep(.el-date-editor) {
  width: min(234px, 100%);
}

.research-card :deep(.el-input-tag) {
  width: 100%;
  min-height: 28px;
  padding: 0;
  background: transparent;
  box-shadow: none;
}

.research-card :deep(.el-input-tag__inner) {
  gap: 8px 7px;
}

.research-card :deep(.el-tag) {
  height: auto;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: #edf3ff;
  color: #2f6bff;
  font-size: 13px;
  line-height: 18px;
}

.research-card :deep(.keyword-tag--productKeywords .el-tag) {
  background: #f4efff;
  color: #7552c9;
}

.research-card :deep(.keyword-tag--industryKeywords .el-tag) {
  background: #eaf8f2;
  color: #16855b;
}

.research-card :deep(.el-tag__content) {
  white-space: normal;
  overflow-wrap: anywhere;
}

.research-card :deep(.el-input-tag.is-disabled .el-input-tag__input-wrapper) {
  display: none;
}

.research-card :deep(.el-form > .el-button) {
  display: flex;
  height: 38px;
  margin: 4px 0 16px auto;
  border-radius: 9px;
  box-shadow: 0 5px 12px rgb(47 107 255 / 20%);
}
</style>
