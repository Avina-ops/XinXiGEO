<template>
  <ElDialog
    v-model="localVisible"
    width="560px"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    title="编辑品牌资料"
  >
    <ElForm
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
    >
      <ElFormItem
        label="产品或服务"
        prop="productName"
      >
        <ElInput
          v-model="form.productName"
          maxlength="120"
        />
      </ElFormItem>
      <ElFormItem
        label="品牌名称"
        prop="brandName"
      >
        <ElInput
          v-model="form.brandName"
          maxlength="80"
        />
      </ElFormItem>
      <ElFormItem label="官网">
        <ElInput
          v-model="form.website"
          placeholder="https://example.com"
        />
      </ElFormItem>
      <ElFormItem label="行业">
        <ElInput v-model="form.industry" />
      </ElFormItem>
      <ElFormItem label="品牌简介">
        <ElInput
          v-model="form.brandIntroduction"
          type="textarea"
          :rows="2"
        />
      </ElFormItem>
      <ElFormItem label="产品调研信息">
        <ElInput
          v-model="form.productResearch"
          type="textarea"
          :rows="2"
        />
      </ElFormItem>
      <ElFormItem label="行业及竞品信息">
        <ElInput
          v-model="form.industryAndCompetitors"
          type="textarea"
          :rows="2"
        />
      </ElFormItem>
      <ElFormItem label="相关搜索词">
        <ElInput
          v-model="form.brandTerms"
          type="textarea"
          :rows="2"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton
          :disabled="busy"
          @click="close"
          >取消</ElButton
        >
        <ElButton
          type="primary"
          :loading="busy"
          @click="submit"
          >保存资料</ElButton
        >
      </div>
    </template>
  </ElDialog>
</template>

<script setup>
import { reactive, ref, watch } from "vue";
import { ElButton, ElDialog, ElForm, ElFormItem, ElInput } from "element-plus";

const props = defineProps({
  busy: { type: Boolean, default: false },
  profile: { type: Object, default: () => ({}) },
  productName: { type: String, default: "" },
});
const emit = defineEmits(["submit"]);

const formRef = ref(null);
const localVisible = defineModel("visible", { type: Boolean, default: false });
const keys = [
  "productName",
  "brandName",
  "website",
  "industry",
  "brandIntroduction",
  "productResearch",
  "industryAndCompetitors",
  "brandTerms",
];
const form = reactive(Object.fromEntries(keys.map((key) => [key, ""])));

const rules = {
  productName: [
    { required: true, message: "请填写产品或服务", trigger: "blur" },
  ],
  brandName: [{ required: true, message: "请填写品牌名称", trigger: "blur" }],
};

watch(localVisible, (visible) => {
  if (!visible) return;
  keys.forEach((key) => {
    form[key] =
      props.profile?.[key] ?? (key === "productName" ? props.productName : "");
  });
});

const close = () => {
  localVisible.value = false;
};

const submit = () => {
  if (props.busy) return;
  formRef.value.validate((valid) => {
    if (!valid) return;
    emit("submit", { ...form });
    close();
  });
};
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
