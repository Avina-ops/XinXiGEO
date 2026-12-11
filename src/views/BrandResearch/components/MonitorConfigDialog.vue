<template>
  <ElDialog
    v-model="localVisible"
    width="560px"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    title="配置监控"
  >
    <ElForm
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
    >
      <ElFormItem label="当前品牌">
        <ElInput
          :model-value="brandName"
          disabled
        />
      </ElFormItem>
      <ElFormItem
        label="监控问题"
        prop="question"
      >
        <ElInput
          v-model="form.question"
          type="textarea"
          :rows="2"
          maxlength="120"
        />
      </ElFormItem>
      <ElFormItem
        label="监控平台"
        prop="platforms"
      >
        <ElCheckboxGroup v-model="form.platforms">
          <ElCheckbox
            v-for="platform in options?.platforms || []"
            :key="platform"
            :label="platform"
          >
            {{ platform }}
          </ElCheckbox>
        </ElCheckboxGroup>
      </ElFormItem>
      <ElFormItem
        label="起止日期"
        prop="dates"
      >
        <ElDatePicker
          v-model="form.dates"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :disabled-date="disabledDate"
          style="width: 100%"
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
          :disabled="!canConfirm"
          @click="submit"
        >
          生成监控计划
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import {
  ElButton,
  ElCheckbox,
  ElCheckboxGroup,
  ElDatePicker,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
} from "element-plus";

const props = defineProps({
  busy: { type: Boolean, default: false },
  brandName: { type: String, default: "" },
  options: { type: Object, default: null },
});
const emit = defineEmits(["confirm"]);

const formRef = ref(null);
const localVisible = defineModel("visible", { type: Boolean, default: false });
const form = reactive({ question: "", platforms: [], dates: [] });

const rules = {
  question: [{ required: true, message: "请填写监控问题", trigger: "blur" }],
  platforms: [
    {
      type: "array",
      required: true,
      min: 1,
      message: "请至少选择一个平台",
      trigger: "change",
    },
  ],
  dates: [
    {
      type: "array",
      required: true,
      min: 2,
      message: "请选择起止日期",
      trigger: "change",
    },
  ],
};

const canConfirm = computed(() => {
  return (
    Boolean(form.question.trim()) &&
    form.platforms.length > 0 &&
    form.dates?.length === 2
  );
});

const disabledDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() < today.getTime();
};

watch(localVisible, (visible) => {
  if (!visible) return;
  const defaults = props.options.defaults;
  form.question = defaults.question;
  form.platforms = [...defaults.platforms];
  form.dates = [...defaults.dates];
  formRef.value?.clearValidate();
});

const close = () => {
  localVisible.value = false;
};

const submit = () => {
  if (props.busy) return;
  formRef.value.validate((valid) => {
    if (!valid) return;
    emit("confirm", {
      question: form.question.trim(),
      platforms: [...form.platforms],
      startDate: form.dates[0],
      endDate: form.dates[1],
    });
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
