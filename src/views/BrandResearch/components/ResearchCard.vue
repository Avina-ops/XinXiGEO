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
          autosize
        />
      </ElFormItem>
      <div class="keyword-cards">
        <KeywordCard
          v-for="field in keywords"
          :key="field.key"
          v-model="form[field.key]"
          :title="field.label"
          :icon="field.icon"
          :variant="field.variant"
          :required="field.key === 'brandKeywords'"
          :disabled="busy || confirmed"
        />
      </div>
      <ElButton
        v-if="!confirmed && !busy"
        type="primary"
        native-type="submit"
        :loading="busy"
      >
        生成用户意图洞察报告 →
      </ElButton>
    </ElForm>
  </article>
</template>

<script setup>
import { Goods, Grid, PriceTag, Search } from "@element-plus/icons-vue";
import KeywordCard from "./KeywordCard.vue";
import StageHeader from "./StageHeader.vue";
import { reactive, watch } from "vue";
import { ElButton, ElForm, ElFormItem, ElInput, ElMessage } from "element-plus";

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
    icon: PriceTag,
    variant: "brand",
  },
  {
    key: "productKeywords",
    label: "商品词",
    icon: Goods,
    variant: "product",
  },
  {
    key: "industryKeywords",
    label: "行业核心词",
    icon: Grid,
    variant: "industry",
  },
];
const copyProfile = (profile) => ({
  brandName: profile.brandName,
  brandDescription: profile.brandDescription,
  brandKeywords: [...profile.brandKeywords],
  productKeywords: [...profile.productKeywords],
  industryKeywords: [...profile.industryKeywords],
});

const form = reactive(copyProfile(props.profile));

const submit = () => {
  if (props.busy || props.confirmed) return;
  if (!form.brandName.trim()) return ElMessage.warning("请输入品牌名称");
  for (const { key } of keywords) {
    const words = form[key].map((word) => word.trim()).filter(Boolean);
    form[key] = [...new Set(words)];
  }
  if (!form.brandKeywords.length)
    return ElMessage.warning("请至少添加一个品牌词");
  emit("confirm", copyProfile(form));
};

watch(form, () => {
  if (!props.busy && !props.confirmed) {
    emit("change", copyProfile(form));
  }
});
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
.research-card :deep(.el-textarea__inner:focus) {
  box-shadow: inset 0 0 0 1px #7097ff;
}

.keyword-cards {
  display: grid;
  gap: 12px;
  padding: 8px 12px 0;
}

.research-card :deep(.el-form > .el-button) {
  display: flex;
  height: 38px;
  margin: 4px 0 16px auto;
  border-radius: 9px;
  box-shadow: 0 5px 12px rgb(47 107 255 / 20%);
}
</style>
