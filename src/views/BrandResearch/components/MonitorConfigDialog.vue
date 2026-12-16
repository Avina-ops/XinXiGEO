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
        v-model="selected"
        class="options"
        aria-label="AI 平台"
      >
        <ElCheckbox
          v-for="name in platforms"
          :key="name"
          :value="name"
          border
        >
          <i :style="{ backgroundColor: platformColor(name) }"></i>
          {{ name }}
        </ElCheckbox>
      </ElCheckboxGroup>
      <h3>每条问句采样轮次</h3>
      <ElInputNumber
        v-model="sampleCount"
        :min="1"
        :step="1"
        step-strictly
        aria-label="每条问句采样轮次"
      />
      <h3>开始日期</h3>
      <ElDatePicker
        v-model="startDate"
        type="date"
        value-format="YYYY-MM-DD"
        aria-label="开始日期"
        :clearable="false"
        :disabled-date="isPastDate"
      />
      <h3>任务周期</h3>
      <ElSelect
        v-model="scheduleType"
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
        class="quote"
        aria-live="polite"
      >
        <p v-if="quoting">正在获取预计积分…</p>
        <div v-else-if="quoteError">
          {{ quoteError }}
          <ElButton
            link
            type="primary"
            @click="loadQuote"
          >
            重新获取
          </ElButton>
        </div>
        <template v-else-if="quote">
          <strong>预计每份报告消耗 {{ quote.points }} 积分</strong>
          <p>
            {{ questionCount }} 条问句 × {{ selected.length }} 个平台 ×
            {{ sampleCount }} 轮采样 ＝ {{ quote.total }} 次查询
          </p>
          <p>当前档位 {{ quote.range }} 次，每次执行生成一份报告。</p>
        </template>
        <p v-else>请至少选择一个平台并填写采样轮次。</p>
      </div>
    </div>
    <template #footer>
      <ElButton @click="visible = false">返回修改问句</ElButton>
      <ElButton
        type="primary"
        :disabled="!quote"
        @click="confirm"
      >
        确认并开始诊断
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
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
import { platformColor } from "../../../utils/platformTheme.js";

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
});
const emit = defineEmits(["confirm"]);

const today = formatDate(new Date(), "YYYY-MM-DD");
const startDate = ref(props.queryDate >= today ? props.queryDate : today);
const isPastDate = (date) => formatDate(date, "YYYY-MM-DD") < today;
const selected = ref([...props.platforms]);
const sampleCount = ref(2);
const scheduleType = ref("once");
const quote = ref(null);
const quoting = ref(false);
const quoteError = ref("");
const scheduleHint = computed(() => SCHEDULE_HINTS[scheduleType.value]);
const config = computed(() => ({
  platforms: [...selected.value],
  sampleCount: sampleCount.value,
  scheduleType: scheduleType.value,
}));
let quoteTimer;
let quoteRequestId = 0;

// 获取预计积分
const loadQuote = () => {
  clearTimeout(quoteTimer);
  quote.value = null;
  quoteError.value = "";
  quoting.value = false;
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
  quoting.value = true;
  quoteTimer = setTimeout(() => {
    getDiagnosisQuote({ questionCount: props.questionCount, ...settings })
      .then((response) => {
        if (requestId !== quoteRequestId) return;
        if (response?.code !== 200 || !response.data) {
          throw new Error(response?.message || "未获取到有效报价");
        }
        quote.value = response.data;
      })
      .catch((error) => {
        if (requestId !== quoteRequestId) return;
        quoteError.value = error.message || "积分预估失败";
      })
      .finally(() => {
        if (requestId === quoteRequestId) quoting.value = false;
      });
  }, 200);
};

// 确认并开始诊断
const confirm = () => {
  if (!visible.value || !quote.value) return;
  visible.value = false;
  emit("confirm", {
    ...config.value,
    startDate: startDate.value,
  });
};

onBeforeUnmount(() => clearTimeout(quoteTimer));

watch([visible, config, () => props.questionCount], () => loadQuote(), {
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

i {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 3px;
  border-radius: 50%;
}

.el-select,
.el-input-number {
  width: 192px;
}

.quote {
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
