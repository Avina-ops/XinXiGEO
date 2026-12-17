<template>
  <ElDialog
    v-model="visible"
    title="配置平台与采样"
    width="min(800px, 94vw)"
    top="6vh"
    append-to-body
    :close-on-click-modal="false"
    class="monitor-dialog"
  >
    <div class="settings">
      <p class="hint">
        已确认
        {{ questionCount }}
        条诊断问句。请选择监测平台、采样轮次和任务周期，核对预计积分后开始诊断。
      </p>
      <h3>AI 平台</h3>
      <ElCheckboxGroup
        v-model="form.platforms"
        class="options"
        aria-label="AI 平台"
      >
        <ElCheckbox
          v-for="name in platforms"
          :key="name"
          :value="name"
          border
        >
          <AiPlatform
            :name="name"
            show-name
          />
        </ElCheckbox>
      </ElCheckboxGroup>
      <h3>每条问句采样轮次</h3>
      <ElInputNumber
        v-model="form.sampleCount"
        :min="1"
        :step="1"
        step-strictly
        aria-label="每条问句采样轮次"
      />
      <h3>开始日期</h3>
      <ElDatePicker
        v-model="form.startDate"
        type="date"
        value-format="YYYY-MM-DD"
        aria-label="开始日期"
        :clearable="false"
        :disabled-date="isPastDate"
      />
      <h3>任务周期</h3>
      <ElSelect
        v-model="form.scheduleType"
        aria-label="任务周期"
      >
        <ElOption
          v-for="item in SCHEDULE_TYPE_OPTIONS"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </ElSelect>
      <p class="hint">{{ scheduleHint }}</p>
      <div
        v-loading="estimate.loading"
        class="quote"
        aria-live="polite"
      >
        <div v-if="estimate.error">
          {{ estimate.error }}
          <ElButton
            link
            type="primary"
            @click="loadQuote"
          >
            重新获取
          </ElButton>
        </div>
        <template v-else-if="estimate.quote">
          <strong>预计每份报告消耗 {{ estimate.quote.points }} 积分</strong>
          <p>
            {{ questionCount }} 条问句 × {{ form.platforms.length }} 个平台 ×
            {{ form.sampleCount }} 轮采样 ＝ {{ estimate.quote.total }} 次查询
          </p>
          <p>当前档位 {{ estimate.quote.range }} 次，每次执行生成一份报告。</p>
        </template>
        <p v-else-if="!estimate.loading">请至少选择一个平台并填写采样轮次。</p>
      </div>
    </div>
    <template #footer>
      <ElButton @click="visible = false">返回修改问句</ElButton>
      <ElButton
        type="primary"
        :disabled="!estimate.quote"
        @click="confirm"
      >
        确认并开始诊断
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, watch } from "vue";
import {
  ElButton,
  ElCheckbox,
  ElCheckboxGroup,
  ElDatePicker,
  ElDialog,
  ElInputNumber,
  ElOption,
  ElSelect,
} from "element-plus";
import { formatDate } from "../../../utils/dateFormat.js";
import { getDiagnosisQuote } from "../../../apis/brand.js";
import { SCHEDULE_TYPE_OPTIONS } from "../../../utils/monitorConfig.js";
import AiPlatform from "../../../components/AiPlatform.vue";

/** 任务周期说明。 */
const SCHEDULE_HINTS = {
  once: "仅执行本次诊断。",
  daily: "每天执行一次诊断。",
  weekly: "每周执行一次诊断。",
};

/**
 * 监控配置弹窗
 * @param {Array} platforms - AI 平台列表
 * @param {Number} questionCount - 诊断问句数量
 * @param {String} queryDate - 开始日期
 */
const props = defineProps({
  platforms: {
    type: Array,
    required: true,
  },
  questionCount: {
    type: Number,
    required: true,
  },
  queryDate: {
    type: String,
    required: true,
  },
});
const visible = defineModel({
  type: Boolean,
  required: true,
});
const emit = defineEmits(["confirm"]);

const today = formatDate(new Date(), "YYYY-MM-DD");
const isPastDate = (date) => formatDate(date, "YYYY-MM-DD") < today;

// 配置平台与采样
const form = reactive({
  startDate: props.queryDate >= today ? props.queryDate : today,
  platforms: [...props.platforms],
  sampleCount: 2,
  scheduleType: "once",
});
const scheduleHint = computed(() => SCHEDULE_HINTS[form.scheduleType]);
const config = computed(() => ({
  platforms: [...form.platforms],
  sampleCount: form.sampleCount,
  scheduleType: form.scheduleType,
}));

// 预计积分
const estimate = reactive({
  quote: null,
  loading: false,
  error: "",
});
let quoteTimer;
let quoteRequestId = 0;

// 获取预计积分
const loadQuote = () => {
  clearTimeout(quoteTimer);
  estimate.quote = null;
  estimate.error = "";
  estimate.loading = false;
  const requestId = ++quoteRequestId;
  const settings = config.value;
  if (
    !visible.value ||
    !props.questionCount ||
    !settings.platforms.length ||
    !settings.sampleCount
  ) {
    return;
  }
  estimate.loading = true;
  quoteTimer = setTimeout(() => {
    getDiagnosisQuote({
      questionCount: props.questionCount,
      ...settings,
    })
      .then((response) => {
        if (requestId !== quoteRequestId) return;
        if (response?.code !== 200 || !response.data) {
          throw new Error(response?.message || "未获取到有效报价");
        }
        estimate.quote = response.data;
      })
      .catch((error) => {
        if (requestId !== quoteRequestId) return;
        estimate.error = error.message || "积分预估失败";
      })
      .finally(() => {
        if (requestId === quoteRequestId) estimate.loading = false;
      });
  }, 200);
};

// 确认并开始诊断
const confirm = () => {
  if (!visible.value || !estimate.quote) return;
  visible.value = false;
  emit("confirm", {
    ...config.value,
    startDate: form.startDate,
  });
};

onBeforeUnmount(() => {
  quoteRequestId++;
  clearTimeout(quoteTimer);
});

watch([visible, config, () => props.questionCount], loadQuote, {
  immediate: true,
});
</script>

<style scoped>
.settings {
  color: #192c48;
  font-size: 16px;
  max-height: 66vh;
  padding: 0 8px 2px;
  overflow-y: auto;
}

h3,
p {
  margin: 0;
  line-height: 1.65;
}

h3 {
  font-size: 16px;
  margin: 18px 0 8px;
}

.hint {
  font-size: 14px;
  font-weight: 400;
  color: #464646;
  margin: 6px 0;
}

.options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(155px, 100%), 1fr));
  gap: 10px;
}

.options :deep(.el-checkbox) {
  margin: 0;
  height: 42px;
  border-radius: 8px;
}

.options :deep(.is-checked) {
  background: #f3f7ff;
}

.el-select,
.el-input-number {
  width: 192px;
}

.quote {
  min-height: 84px;
  margin-top: 16px;
  padding: 12px 16px;
  background: #f3f7ff;
  border: 1px solid #d4e1ff;
  border-radius: 10px;
  color: #2459cc;
  font-size: 14px;
}

.quote strong {
  font-size: 16px;
}
</style>
