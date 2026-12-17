<template>
  <!-- 需求分析与诊断问句卡片 -->
  <article
    class="question-card"
    aria-label="需求分析与诊断问句"
  >
    <StageHeader
      title="需求分析与诊断问句"
      :icon="Aim"
      :confirmed="confirmed"
    />
    <!-- 提问意图列表 -->
    <fieldset :disabled="busy && !confirmed">
      <!-- 左侧意图列表 -->
      <div class="intent-list">
        <header>
          <strong>提问意图</strong>
          <ElButton
            v-if="!confirmed"
            class="dashed"
            :disabled="busy"
            @click="addGroup"
          >
            ＋ 添加意图
          </ElButton>
        </header>
        <div
          v-for="item in groups"
          :key="item.id"
          class="intent"
          :class="{ active: group?.id === item.id }"
        >
          <input
            type="checkbox"
            :disabled="confirmed"
            :aria-label="'全选' + item.label"
            :checked="
              counts[item.id] > 0 && counts[item.id] === item.questions.length
            "
            :indeterminate="
              counts[item.id] > 0 && counts[item.id] < item.questions.length
            "
            @change="toggle(item, $event.target.checked)"
          />
          <button
            class="heading"
            type="button"
            :aria-pressed="group?.id === item.id"
            @click="opened = item.id"
          >
            <strong>{{ item.label }}</strong>
            <small>
              已选 {{ counts[item.id] }}/{{ item.questions.length }}
            </small>
          </button>
          <button
            v-if="!confirmed"
            class="icon-btn"
            type="button"
            :aria-label="'删除意图' + item.label"
            @click="remove(groups, item, item.label)"
          >
            ×
          </button>
        </div>
        <span v-if="!groups.length">暂无意图</span>
      </div>

      <!-- 右侧问句展开列表 -->
      <section class="questions">
        <template v-if="group">
          <header>
            <strong>{{ group.label }}</strong>
            <ElButton
              v-if="!confirmed"
              class="dashed"
              :disabled="
                group.questions.length >= maxQuestions || !!drafts[group.id]
              "
              @click="addQuestion(group)"
            >
              ＋ 添加问句（{{ group.questions.length }}/{{ maxQuestions }}）
            </ElButton>
          </header>
          <p v-if="!group.questions.length && !drafts[group.id]">暂无问句</p>
          <div
            v-for="(question, index) in group.questions"
            :key="question.id"
            class="item"
          >
            <input
              v-model="question.selected"
              :disabled="confirmed"
              type="checkbox"
              :aria-label="'选择问句' + (index + 1)"
            />
            <small class="item-index">
              {{ String(index + 1).padStart(2, "0") }}
            </small>
            <span
              v-if="confirmed"
              class="question-text"
            >
              {{ question.text }}
            </span>
            <ElInput
              v-else
              v-model="question.text"
              class="item-input"
              type="textarea"
              autosize
              resize="none"
              placeholder="请输入诊断问句"
            />
            <button
              v-if="!confirmed"
              class="icon-btn item-delete"
              type="button"
              :aria-label="'删除问句' + (index + 1)"
              @click.prevent="remove(group.questions, question, '这条问句')"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div
            v-if="!confirmed && drafts[group.id]"
            class="item item--draft"
          >
            <span
              class="draft-checkbox"
              aria-hidden="true"
            ></span>
            <small class="item-index">
              {{ String(group.questions.length + 1).padStart(2, "0") }}
            </small>
            <ElInput
              v-model="drafts[group.id].text"
              class="item-input"
              type="textarea"
              autosize
              resize="none"
              placeholder="请输入诊断问句"
              aria-label="新增诊断问句"
              @keydown.enter.exact.prevent="confirmDraft(group)"
            />
            <div class="draft-actions">
              <ElButton
                class="confirm-draft-btn"
                type="primary"
                size="small"
                @click="confirmDraft(group)"
              >
                确认
              </ElButton>
              <button
                class="icon-btn item-delete"
                type="button"
                aria-label="取消添加问句"
                @click="cancelDraft(group)"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          </div>
        </template>
        <p v-else>请先添加意图和问句。</p>
      </section>
    </fieldset>
    <ElDialog
      v-model="visible"
      title="添加意图"
      width="min(560px, 92vw)"
      append-to-body
      :close-on-click-modal="false"
      @closed="draft = null"
    >
      <div
        v-if="draft"
        class="intent-editor"
      >
        <label for="intent-direction">意图方向</label>
        <ElInput
          id="intent-direction"
          v-model="draft.label"
          placeholder="例如：售后服务与维修保障"
        />
        <strong
          >意图问句（{{ draft.questions.length }}/{{ maxQuestions }}）</strong
        >
        <div
          v-for="(question, index) in draft.questions"
          :key="question.id"
          class="draft-row"
        >
          <ElInput
            v-model="question.text"
            :placeholder="'请输入第 ' + (index + 1) + ' 条问句'"
            :aria-label="'意图问句 ' + (index + 1)"
          />
          <ElButton
            link
            type="danger"
            :disabled="draft.questions.length === 1"
            @click="remove(draft.questions, question, '这条问句')"
          >
            删除
          </ElButton>
        </div>
        <ElButton
          plain
          type="primary"
          :disabled="draft.questions.length >= maxQuestions"
          @click="appendIntentQuestion"
        >
          添加问句
        </ElButton>
      </div>
      <template #footer>
        <ElButton @click="visible = false">取消</ElButton>
        <ElButton
          type="primary"
          @click="saveGroup"
        >
          保存意图
        </ElButton>
      </template>
    </ElDialog>
    <footer>
      <strong>
        已选 {{ selectedGroups }} 个意图 · {{ selected.length }} 条问句
      </strong>
      <ElButton
        v-if="!confirmed"
        type="primary"
        :disabled="!selected.length"
        :loading="busy"
        @click="submit"
      >
        确认问句，配置平台与采样 →
      </ElButton>
    </footer>
  </article>
</template>

<script setup>
import { Aim } from "@element-plus/icons-vue";
import StageHeader from "./StageHeader.vue";
import { computed, reactive, ref, watch } from "vue";
import {
  ElButton,
  ElDialog,
  ElInput,
  ElMessage,
  ElMessageBox,
} from "element-plus";

/**
 * 问句卡片组件
 * @param {Object} plan - 问句计划对象
 * @param {Boolean} busy - 是否正在处理中
 * @param {Boolean} confirmed - 是否已确认
 */
const props = defineProps({
  plan: {
    type: Object,
    required: true,
  },
  busy: Boolean,
  confirmed: Boolean,
});
const emit = defineEmits(["change", "confirm"]);

// 问句组数据
const copyGroups = (items) =>
  items.map((group) => ({
    ...group,
    questions: group.questions.map((question) => ({ ...question })),
  }));
const groups = ref(copyGroups(props.plan.groups));

// 当前展开的意图
const opened = ref(groups.value[0]?.id);
const group = computed(
  () =>
    groups.value.find((item) => item.id === opened.value) || groups.value[0],
);

// 各意图已选问句数
const counts = computed(() =>
  Object.fromEntries(
    groups.value.map((group) => [
      group.id,
      group.questions.filter((item) => item.selected).length,
    ]),
  ),
);

// 已选意图数
const selectedGroups = computed(
  () => Object.values(counts.value).filter(Boolean).length,
);

// 已选问句
const selected = computed(() =>
  groups.value.flatMap((group) =>
    group.questions
      .filter((item) => item.selected)
      .map((item) => ({
        id: item.id,
        text: item.text.trim(),
        intent: group.intent,
        intentLabel: group.label,
      })),
  ),
);

// 切换问句组选中状态
const toggle = (group, checked) => {
  for (const item of group.questions) item.selected = checked;
};

const maxQuestions = 10;
const visible = ref(false);
const draft = ref(null);
const drafts = reactive({});

const createId = () => crypto.getRandomValues(new Uint32Array(4)).join("-");

const createQuestion = (text = "") => ({
  id: createId(),
  text,
  selected: true,
});

const appendIntentQuestion = () => {
  if (!draft.value || draft.value.questions.length >= maxQuestions) return;
  draft.value.questions.push(createQuestion());
};

const addQuestion = (group) => {
  if (group.questions.length >= maxQuestions || drafts[group.id]) return;
  drafts[group.id] = { text: "" };
};

const confirmDraft = (group) => {
  const pending = drafts[group.id];
  if (!pending) return;
  const text = pending.text.trim();
  if (!text) return ElMessage.warning("请输入诊断问句");
  if (group.questions.length >= maxQuestions) return;
  group.questions.push(createQuestion(text));
  delete drafts[group.id];
};

const cancelDraft = (group) => {
  delete drafts[group.id];
};

const addGroup = () => {
  draft.value = {
    id: createId(),
    intent: "custom",
    custom: true,
    label: "",
    questions: [createQuestion()],
  };
  visible.value = true;
};

const saveGroup = () => {
  if (!visible.value || !draft.value || props.busy || props.confirmed) return;
  const group = draft.value;
  group.label = group.label.trim();
  if (!group.label) return ElMessage.warning("请输入意图方向");
  if (groups.value.some((item) => item.label === group.label)) {
    return ElMessage.warning("该意图方向已存在");
  }
  if (!group.questions.length || group.questions.length > maxQuestions) {
    return ElMessage.warning(`每个意图需填写 1 至 ${maxQuestions} 条问句`);
  }
  for (const question of group.questions) {
    question.text = question.text.trim();
    if (!question.text) return ElMessage.warning("请填写完整的意图问句");
  }
  groups.value.push(group);
  opened.value = group.id;
  visible.value = false;
};

const remove = async (items, item, name) => {
  const ok = await ElMessageBox.confirm(
    `确定删除“${name}”吗？`,
    "删除确认",
  ).catch(() => false);
  if (ok && items.includes(item)) items.splice(items.indexOf(item), 1);
};

const submit = () => {
  if (props.busy || props.confirmed) return;
  const pendingGroup = groups.value.find((group) => drafts[group.id]);
  if (pendingGroup) {
    opened.value = pendingGroup.id;
    return ElMessage.warning("请先确认或取消正在添加的问句");
  }
  if (!selected.value.length) return;
  const invalid = groups.value.find((group) =>
    group.questions.some((item) => item.selected && !item.text.trim()),
  );
  if (invalid) {
    opened.value = invalid.id;
    return ElMessage.warning("请填写或取消勾选空白问句");
  }
  emit("confirm", selected.value);
};

watch(
  groups,
  (items) => {
    emit("change", copyGroups(items));
  },
  { deep: true },
);
</script>

<style scoped>
.intent-editor {
  display: grid;
  gap: 12px;
  max-height: 55vh;
  overflow-y: auto;
  padding: 2px 6px;
}

.draft-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.question-card {
  container-type: inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding: 16px;
  border: 1px solid #edf1f7;
  border-radius: 16px;
  color: var(--insight-text);
  font-size: var(--geo-font-size-base);
}

.questions > header,
.intent-list > header,
footer,
.intent,
.draft-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.intent-list,
.questions,
footer {
  border: 1px solid #e3e9f4;
  border-radius: 14px;
  background: #fff;
  padding: 14px 18px;
}

.question-card :deep(.card-header) {
  margin: -16px -16px 0;
  border-radius: 15px 15px 0 0;
}

footer {
  flex-wrap: wrap;
  gap: 10px 16px;
}

small,
.item-index {
  color: var(--insight-muted);
  font-size: var(--chat-small);
}

fieldset {
  display: grid;
  grid-template-columns: minmax(214px, 28%) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
  padding: 0;
  margin: 0;
  min-width: 0;
  border: none;
}

.intent-list,
.questions,
footer {
  box-shadow: 0 4px 14px #1c34550e;
  min-width: 0;
}

.intent-list {
  padding: 8px 12px 10px;
}

.intent-list > header {
  margin: 0 -4px;
  padding: 6px 4px 12px;
}

.intent {
  padding: 0 10px;
  gap: 9px;
  border-radius: 10px;
}

.intent:hover {
  background: #f6f8ff;
}

.intent.active {
  background: #edf2ff;
}

input[type="checkbox"] {
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  margin: 0;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border: 1.5px solid #cbd5e1;
  border-radius: 5px;
  background: #fff;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  transition:
    border-color 0.16s ease,
    background 0.16s ease,
    box-shadow 0.16s ease;
}

input[type="checkbox"]:hover:not(:disabled) {
  border-color: #86b98f;
}

input[type="checkbox"]:checked,
input[type="checkbox"]:indeterminate {
  border-color: #16a34a;
  background: #16a34a;
}

input[type="checkbox"]:checked:hover:not(:disabled),
input[type="checkbox"]:indeterminate:hover:not(:disabled) {
  border-color: #12903f;
  background: #12903f;
}

input[type="checkbox"]:checked::after {
  position: absolute;
  top: 1px;
  left: 5px;
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  content: "";
  transform: rotate(45deg);
}

input[type="checkbox"]:indeterminate::after {
  position: absolute;
  top: 6px;
  left: 3px;
  width: 9px;
  height: 2.5px;
  border-radius: 2px;
  background: #fff;
  content: "";
}

input[type="checkbox"]:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgb(22 163 74 / 18%);
}

input[type="checkbox"]:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.draft-checkbox {
  display: inline-block;
  box-sizing: border-box;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border: 1.5px dashed #86b98f;
  border-radius: 5px;
  background: #f0fdf4;
}

button:not(.el-button) {
  border: 0;
  background: transparent;
  cursor: pointer;
}

.heading {
  text-align: left;
  flex: 1;
  min-width: 0;
  padding: 12px 0;
  font: inherit;
  color: inherit;
  overflow-wrap: anywhere;
}

.heading small {
  display: block;
  margin-top: 4px;
}

.icon-btn {
  color: var(--insight-muted);
  font-size: 18px;
  padding: 3px;
}

.icon-btn:hover {
  color: #dc4040;
}

.questions > header,
.intent-list > header {
  justify-content: space-between;
  font-size: var(--chat-title);
  padding: 6px 0 14px;
  border-bottom: 1px solid #edf1f8;
  overflow-wrap: anywhere;
}

.item {
  display: grid;
  grid-template-columns: 18px 24px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  padding: 9px 0;
  min-height: 32px;
  border-bottom: 1px solid #f0f3f9;
}

.question-text {
  grid-column: 3 / -1;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.item-input :deep(.el-textarea__inner) {
  color: var(--insight-text);
  font-size: var(--geo-font-size-base);
  padding: 5px;
  box-shadow: none;
}

.item-input :deep(.el-textarea__inner:hover),
.item-input :deep(.el-textarea__inner:focus),
.item--draft :deep(.el-textarea__inner) {
  box-shadow: inset 0 0 0 1px #b4c9ff;
}

footer strong {
  margin-right: auto;
}

footer .el-button,
.dashed {
  margin: 0;
  border-radius: 9px;
  font-size: var(--geo-font-size-base);
  height: 38px;
}

.dashed {
  border-style: dashed;
}

.el-button.dashed:not(.is-disabled) {
  border-color: #2f6bff;
  background: #f2f7ff;
  color: #2f6bff;
}

.el-button.dashed:not(.is-disabled):hover,
.el-button.dashed:not(.is-disabled):focus-visible {
  border-color: #2f6bff;
  background: #e6f0ff;
  color: #1f57e6;
}

.el-button.dashed.is-disabled,
.el-button.dashed.is-disabled:hover,
.el-button.dashed.is-disabled:focus {
  border-color: #e3e8f0;
  background: #f5f7fa;
  color: #a8b0bd;
  opacity: 1;
}

footer .el-button--primary {
  background: #315eff;
  box-shadow: 0 5px 12px #315eff33;
}

footer .el-button--primary.is-disabled {
  opacity: 0.5;
}

@container (max-width: 680px) {
  fieldset {
    grid-template-columns: minmax(0, 1fr);
  }

  .intent-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(185px, 100%), 1fr));
  }

  .intent-list > header {
    grid-column: 1 / -1;
  }

  footer strong {
    width: 100%;
  }

  .item {
    gap: 5px;
  }

  .draft-actions {
    grid-column: 3 / -1;
  }
}
</style>
