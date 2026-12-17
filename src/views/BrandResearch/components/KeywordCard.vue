<template>
  <!-- 关键词卡片组件 -->
  <section
    class="keyword-card"
    :class="[`keyword-card--${variant}`, { 'is-disabled': disabled }]"
  >
    <header class="kw-head">
      <span class="kw-icon">
        <ElIcon><component :is="icon" /></ElIcon>
      </span>
      <strong class="kw-title"> {{ title }}<em v-if="required">*</em> </strong>
      <span class="kw-count">{{ modelValue.length }}</span>
    </header>
    <div class="kw-body">
      <div class="kw-tags">
        <span
          v-for="(word, index) in modelValue"
          :key="`${word}-${index}`"
          class="kw-tag"
        >
          <span class="kw-tag-text">{{ word }}</span>
          <button
            v-if="variant !== 'brand' && !disabled"
            class="kw-remove"
            type="button"
            :aria-label="`删除${word}`"
            @click="remove(index)"
          >
            ×
          </button>
        </span>
        <span
          v-if="adding"
          class="kw-add-input"
        >
          <ElInput
            ref="inputRef"
            v-model="draft"
            size="small"
            :placeholder="`输入${title}，回车确认`"
            @keyup.enter="confirmAdd"
            @keyup.esc="cancelAdd"
            @blur="confirmAdd"
          />
        </span>
        <button
          v-else-if="!disabled"
          class="kw-add"
          type="button"
          @click="startAdd"
        >
          ＋ 添加{{ addLabel || title }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { nextTick, ref } from "vue";
import { ElIcon, ElInput } from "element-plus";

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  icon: {
    type: [Object, Function],
    required: true,
  },
  modelValue: {
    type: Array,
    default: () => [],
  },
  variant: {
    type: String,
    default: "brand",
  },
  required: Boolean,
  disabled: Boolean,
  addLabel: {
    type: String,
    default: "",
  },
});
const emit = defineEmits(["update:modelValue"]);

const adding = ref(false);
const draft = ref("");
const inputRef = ref(null);

const startAdd = () => {
  adding.value = true;
  draft.value = "";
  nextTick(() => inputRef.value?.focus?.());
};

const confirmAdd = () => {
  if (!adding.value) return;
  const value = draft.value.trim();
  if (value && !props.modelValue.includes(value)) {
    emit("update:modelValue", [...props.modelValue, value]);
  }
  draft.value = "";
  adding.value = false;
};

const cancelAdd = () => {
  draft.value = "";
  adding.value = false;
};

const remove = (index) => {
  emit(
    "update:modelValue",
    props.modelValue.filter((_, i) => i !== index),
  );
};
</script>

<style scoped>
.keyword-card {
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid #e4ebf6;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 3px 12px rgb(23 43 99 / 5%);
}

.kw-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding: 13px 16px 11px;
}

.kw-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 8px;
  color: #fff;
  font-size: 15px;
}

.keyword-card--brand .kw-icon {
  background: linear-gradient(145deg, #26b7a5, #078578);
}

.keyword-card--product .kw-icon {
  background: linear-gradient(145deg, #9a7bff, #7351e8);
}

.keyword-card--industry .kw-icon {
  background: linear-gradient(145deg, #5a92ff, #2f6bff);
}

.kw-title {
  color: #1d2129;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
}

.kw-title em {
  margin-left: 2px;
  color: #f04438;
  font-style: normal;
}

.kw-count {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  min-width: 24px;
  height: 22px;
  margin-left: auto;
  padding: 0 6px;
  border-radius: 11px;
  background: #f2f5fa;
  color: #8a94a6;
  font-size: 12px;
  font-weight: 600;
}

.kw-body {
  padding: 0 16px 14px;
}

.kw-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.kw-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 18px;
}

.kw-tag-text {
  overflow-wrap: anywhere;
}

.keyword-card--brand .kw-tag {
  background: #e6f7f3;
  color: #087569;
  font-weight: 500;
}

.keyword-card--product .kw-tag {
  background: #eff1ff;
  color: #6247d6;
  font-weight: 500;
}

.keyword-card--industry .kw-tag {
  background: #eaf1ff;
  color: #2f6bff;
}

.kw-remove {
  flex: 0 0 auto;
  width: 15px;
  height: 15px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 14px;
  line-height: 14px;
  opacity: 0.55;
}

.kw-remove:hover {
  background: rgb(0 0 0 / 6%);
  opacity: 1;
}

.kw-add-input {
  width: 170px;
  max-width: 100%;
}

.kw-add {
  min-height: 30px;
  padding: 5px 12px;
  border: 1px dashed #c9d6ee;
  border-radius: 8px;
  background: #fff;
  color: #2f6bff;
  cursor: pointer;
  font-size: 13px;
  transition:
    border-color 0.16s ease,
    background 0.16s ease,
    color 0.16s ease;
}

.kw-add:hover:not(:disabled) {
  border-color: #2f6bff;
  background: #f2f7ff;
  color: #1f57e6;
}

.keyword-card.is-disabled .kw-add,
.keyword-card.is-disabled .kw-remove {
  cursor: not-allowed;
  opacity: 0.6;
}
</style>
