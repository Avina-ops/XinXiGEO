<template>
  <ElDialog
    v-model="localVisible"
    width="720px"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    title="配置监测"
  >
    <!-- 监控配置表单 -->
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
        label="监测问题"
        prop="questions"
      >
        <div class="question-editor">
          <div
            v-for="(question, index) in form.questions"
            :key="question.id"
            class="question-row"
          >
            <ElSelect
              v-model="question.intent"
              class="question-intent"
              aria-label="问题意图"
            >
              <ElOption
                v-for="item in QUESTION_INTENTS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
            <ElInput
              v-model="question.text"
              placeholder="请输入监测问题"
              maxlength="120"
            />
            <ElButton
              :icon="Delete"
              aria-label="删除问题"
              @click="removeQuestion(index)"
            />
          </div>
          <div class="question-actions">
            <ElButton
              :icon="Plus"
              @click="addQuestion"
            >
              添加问题
            </ElButton>
            <ElButton
              :icon="MagicStick"
              :loading="recommending"
              @click="recommendQuestions"
            >
              按品牌词自动推荐
            </ElButton>
          </div>
        </div>
      </ElFormItem>
      <div class="form-grid">
        <ElFormItem
          label="监测平台"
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
          label="采样次数"
          prop="sampleCount"
        >
          <ElRadioGroup v-model="form.sampleCount">
            <ElRadioButton
              v-for="count in SAMPLE_COUNT_OPTIONS"
              :key="count"
              :value="count"
            >
              {{ count }} 次
            </ElRadioButton>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem
          label="采集模式"
          prop="captureMode"
        >
          <ElSelect v-model="form.captureMode">
            <ElOption
              v-for="item in CAPTURE_MODE_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem
          label="监测周期"
          prop="scheduleType"
        >
          <ElRadioGroup v-model="form.scheduleType">
            <ElRadioButton
              v-for="item in SCHEDULE_TYPE_OPTIONS"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </ElRadioButton>
          </ElRadioGroup>
        </ElFormItem>
      </div>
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
        <span class="points-preview">
          预计消耗 <strong>{{ points }}</strong> 积分
        </span>
        <ElButton
          :disabled="busy"
          @click="close"
        >
          取消
        </ElButton>
        <ElButton
          type="primary"
          :loading="busy"
          :disabled="!canConfirm || recommending"
          @click="submit"
        >
          生成监测计划
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Delete, MagicStick, Plus } from "@element-plus/icons-vue";
import {
  ElButton,
  ElCheckbox,
  ElCheckboxGroup,
  ElDatePicker,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElOption,
  ElRadioButton,
  ElRadioGroup,
  ElSelect,
} from "element-plus";
import { recommendBrandQuestions } from "../../../apis/brand.js";
import {
  CAPTURE_MODE_OPTIONS,
  QUESTION_INTENTS,
  SAMPLE_COUNT_OPTIONS,
  SCHEDULE_TYPE_OPTIONS,
  getMonitorPoints,
  toQuestions,
} from "../../../utils/monitorConfig.js";

/**
 * 监测配置弹窗属性
 */
const props = defineProps({
  busy: {
    type: Boolean,
    default: false,
  },
  industry: String,
  brandName: {
    type: String,
    default: "",
  },
  productName: {
    type: String,
    default: "",
  },
  options: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["confirm"]);

const formRef = ref(null);
const localVisible = defineModel("visible", { type: Boolean, default: false });
const recommending = ref(false);

// 监测配置表单数据
const form = reactive({
  questions: [],
  platforms: [],
  sampleCount: 3,
  captureMode: "consumer_web",
  scheduleType: "once",
  dates: [],
});

// 监测问题表单验证规则
const validateQuestions = (rule, value, callback) => {
  if (!value.length) {
    callback(new Error("请至少添加一个监测问题"));
    return;
  }
  if (value.some((item) => !item.text.trim())) {
    callback(new Error("请补全监测问题"));
    return;
  }
  if (new Set(value.map((item) => item.text.trim())).size !== value.length) {
    callback(new Error("请删除重复问题，避免重复采样"));
    return;
  }
  callback();
};

// 监测配置表单验证规则
const rules = {
  questions: [{ validator: validateQuestions, trigger: "blur" }],
  platforms: [
    {
      type: "array",
      required: true,
      min: 1,
      message: "请至少选择一个平台",
      trigger: "change",
    },
  ],
  sampleCount: [
    {
      required: true,
      message: "请选择采样次数",
      trigger: "change",
    },
  ],
  captureMode: [
    {
      required: true,
      message: "请选择采集模式",
      trigger: "change",
    },
  ],
  scheduleType: [
    {
      required: true,
      message: "请选择监测周期",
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

// 计算有效监测数量
const validQuestionCount = computed(
  () => form.questions.filter((item) => item.text.trim()).length,
);

// 计算预计消耗积分
const points = computed(() =>
  getMonitorPoints(
    validQuestionCount.value,
    form.platforms.length,
    form.sampleCount,
  ),
);

// 计算是否可以确认提交
const canConfirm = computed(
  () =>
    validQuestionCount.value > 0 &&
    form.platforms.length > 0 &&
    form.dates?.length === 2,
);

// 禁用日期选择器中的历史日期
const disabledDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() < today.getTime();
};

// 添加监测问题
const addQuestion = () => {
  form.questions.push({
    id: crypto.randomUUID(),
    text: "",
    intent: "recommend",
  });
};

const removeQuestion = (index) => {
  form.questions.splice(index, 1);
};

// 自动推荐会整体替换问题列表，并为每条推荐补上稳定 ID 作为列表 key。
let recommendationId = 0;
const recommendQuestions = () => {
  if (recommending.value) return;
  const requestId = ++recommendationId;
  recommending.value = true;
  recommendBrandQuestions({
    brandName: props.brandName,
    industry: props.industry,
    productName: props.productName,
  })
    .then((response) => {
      if (requestId !== recommendationId) return;
      if (response.code === 200) {
        form.questions = response.data.map((item) => ({
          ...item,
          id: crypto.randomUUID(),
        }));
      }
    })
    .catch((error) => {
      if (requestId !== recommendationId) return;
      ElMessage.error(error.message || "推荐问题失败，请重试。");
    })
    .finally(() => {
      if (requestId === recommendationId) recommending.value = false;
    });
};

const close = () => {
  localVisible.value = false;
};

const submit = () => {
  if (props.busy) return;
  formRef.value.validate((valid) => {
    if (!valid) return;
    emit("confirm", {
      questions: toQuestions(form.questions),
      platforms: [...form.platforms],
      sampleCount: form.sampleCount,
      captureMode: form.captureMode,
      scheduleType: form.scheduleType,
      startDate: form.dates[0],
      endDate: form.dates[1],
    });
    close();
  });
};

// 每次打开弹窗都按接口默认值回填，避免保留上一次的编辑内容。
watch(localVisible, (visible) => {
  if (!visible) {
    recommendationId++;
    recommending.value = false;
    return;
  }
  const defaults = props.options?.defaults;
  if (!defaults) return;
  form.questions = toQuestions(defaults.questions);
  form.platforms = [...defaults.platforms];
  form.sampleCount = defaults.sampleCount;
  form.captureMode = defaults.captureMode;
  form.scheduleType = defaults.scheduleType;
  form.dates = [...defaults.dates];
  formRef.value?.clearValidate();
});
</script>

<style scoped>
.question-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.question-tip {
  color: #52678a;
  line-height: 1.6;
}

.question-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.question-intent {
  flex: 0 0 120px;
}

.question-actions {
  display: flex;
  gap: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.points-preview {
  margin-right: auto;
  color: var(--el-text-color-regular);
}

.points-preview strong {
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
}
</style>
