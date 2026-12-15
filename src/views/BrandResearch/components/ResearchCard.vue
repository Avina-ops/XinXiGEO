<template>
  <article class="research-card">
    <header class="card-head">
      <span class="card-title">
        <ElIcon class="card-title__icon">
          <Document />
        </ElIcon>
        <strong>品牌资料</strong>
      </span>
      <span class="card-state">
        <ElIcon>
          <CircleCheckFilled />
        </ElIcon>
        {{ showActions ? "已生成 · 可编辑" : "已确认" }}
      </span>
    </header>

    <div class="identity">
      <strong>{{ profile.productName }}</strong>
      <span>
        {{ profile.brandName }} · {{ profile.industry || "行业待补充" }}
      </span>
      <span>官网 {{ profile.website || "待补充" }}</span>
    </div>

    <section class="block">
      <h3 class="block-title">
        <ElIcon>
          <Memo />
        </ElIcon>
        品牌简介
      </h3>
      <p class="block-text">{{ profile.brandIntroduction || "暂未提供" }}</p>
    </section>

    <section class="block">
      <h3 class="block-title">
        <ElIcon>
          <Goods />
        </ElIcon>
        产品调研信息
      </h3>
      <p class="block-text">{{ profile.productResearch || "暂未提供" }}</p>
      <ul
        v-if="profile.productSpecs?.length"
        class="spec-grid"
      >
        <li
          v-for="item in profile.productSpecs"
          :key="`${item.label}-${item.value}`"
          class="spec-item"
        >
          <ElIcon class="spec-check">
            <Check />
          </ElIcon>
          <span>
            <b v-if="item.label">{{ item.label }}：</b>{{ item.value }}
          </span>
        </li>
      </ul>
    </section>

    <section class="block">
      <h3 class="block-title">
        <ElIcon>
          <User />
        </ElIcon>
        潜在客户与选购需求
      </h3>
      <dl class="audience">
        <div>
          <dt>目标人群</dt>
          <dd>{{ profile.audience || "待补充" }}</dd>
        </div>
        <div>
          <dt>使用场景</dt>
          <dd>{{ profile.scenario || "待补充" }}</dd>
        </div>
        <div>
          <dt>核心需求</dt>
          <dd>{{ profile.demand || "待补充" }}</dd>
        </div>
      </dl>
    </section>

    <section class="block">
      <h3 class="block-title">
        <ElIcon>
          <DataAnalysis />
        </ElIcon>
        行业及竞品信息
      </h3>
      <p class="block-text">
        {{ profile.industryAndCompetitors || "暂未提供" }}
      </p>
      <ul
        v-if="profile.competitors?.length"
        class="competitor-grid"
      >
        <li
          v-for="item in profile.competitors"
          :key="item.name"
          class="competitor-item"
        >
          <span
            class="competitor-logo"
            :style="{ backgroundColor: item.color || '#64748b' }"
          >
            {{ item.name.slice(0, 1) }}
          </span>
          <span class="competitor-info">
            <strong>{{ item.name }}</strong>
            <small>{{ item.desc || "暂无说明" }}</small>
          </span>
        </li>
      </ul>
    </section>

    <section class="block block--last">
      <h3 class="block-title">
        <ElIcon>
          <PriceTag />
        </ElIcon>
        相关搜索词
      </h3>
      <template v-if="termGroups.length">
        <div
          v-for="(group, index) in termGroups"
          :key="group.label || index"
          class="term-group"
        >
          <p
            v-if="group.label"
            class="term-label"
          >
            {{ group.label }}
          </p>
          <div class="term-chips">
            <span
              v-for="term in group.terms"
              :key="term"
              class="term-chip"
              :class="{ 'term-chip--primary': group.primary }"
              :style="termStyle(term)"
            >
              <span
                v-if="group.primary"
                class="term-dot"
                aria-hidden="true"
              >
              </span>
              {{ term }}
            </span>
          </div>
        </div>
      </template>
      <p
        v-else
        class="block-text"
      >
        {{ profile.brandTerms || "暂未提供" }}
      </p>
    </section>

    <footer
      v-if="showActions"
      class="research-actions"
    >
      <ElButton
        :disabled="busy"
        @click="emit('edit')"
      >
        编辑资料
      </ElButton>
      <ElButton
        type="primary"
        :loading="busy"
        @click="emit('confirm')"
      >
        确认并配置监测
      </ElButton>
    </footer>
  </article>
</template>

<script setup>
import { computed } from "vue";
import { ElButton, ElIcon } from "element-plus";
import {
  Check,
  CircleCheckFilled,
  DataAnalysis,
  Document,
  Goods,
  Memo,
  PriceTag,
  User,
} from "@element-plus/icons-vue";

/**
 * 品牌调研卡片组件。
 * @param {Object} profile 品牌调研资料。
 * @param {boolean} busy 是否正在处理中。
 * @param {boolean} showActions 是否显示操作按钮。
 */
const props = defineProps({
  profile: {
    type: Object,
    required: true,
  },
  busy: {
    type: Boolean,
    default: false,
  },
  showActions: {
    type: Boolean,
    default: true,
  },
});
const emit = defineEmits(["edit", "confirm"]);

const termGroups = computed(() => {
  const groups = props.profile?.termGroups;
  if (Array.isArray(groups)) {
    return groups.filter((group) => group?.terms?.length);
  }
  const raw = props.profile?.brandTerms;
  if (!raw) return [];
  const terms = String(raw)
    .split(/[、,，;；\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return terms.length ? [{ label: "", terms }] : [];
});

const termPalette = [
  "#4f6ef7",
  "#8b5cf6",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
];

/**
 * 按词生成稳定的浅色标签配色，同一个词每次颜色固定。
 * @param {string} term 搜索词。
 * @returns {{ color: string, backgroundColor: string, borderColor: string }} 内联样式。
 */
const termStyle = (term) => {
  let hash = 0;
  for (let i = 0; i < term.length; i += 1) {
    hash += term.charCodeAt(i);
  }
  const color = termPalette[hash % termPalette.length];
  return {
    color,
    backgroundColor: `${color}14`,
    borderColor: `${color}3d`,
  };
};
</script>

<style scoped>
.research-card {
  width: 100%;
  padding: 18px 20px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 14px;
  background: #fff;
  box-sizing: border-box;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.card-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
}

.card-title__icon {
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
}

.card-state {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
  font-size: var(--geo-font-size-base);
  line-height: 22px;
}

.block {
  padding: 14px 0;
  border-bottom: 1px dashed var(--el-border-color-lighter);
}

.block--last {
  padding-bottom: 4px;
  border-bottom: none;
}

.block-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 12px;
  padding: 4px 14px 4px 10px;
  border: 1px solid #dbe7ff;
  border-left: 3px solid var(--geo-color-primary);
  border-radius: 6px;
  background: linear-gradient(90deg, #edf3ff 0%, #f8fbff 100%);
  color: var(--geo-headline-color);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 1.6;
}

.block-title .el-icon {
  color: var(--geo-color-primary);
  font-size: var(--geo-font-size-base);
}

.block-text {
  margin: 0;
  color: #1f2329;
  font-size: var(--geo-font-size-base);
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.identity,
.audience {
  display: grid;
  gap: 8px;
  margin: 14px 0 0;
  font-size: var(--geo-font-size-base);
  overflow-wrap: anywhere;
}

.identity {
  padding: 16px;
  border-radius: 10px;
  background: linear-gradient(110deg, #edf3ff, #f6faff);
  color: #1f2329;
}

.identity strong {
  font-size: 18px;
  color: #162e56;
}

.identity small,
.audience dt {
  color: #334155;
  font-size: 12px;
}

.audience {
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.audience div {
  padding: 12px;
  border-radius: 8px;
  background: #f6f8fc;
}

.audience dd {
  margin: 6px 0 0;
  color: #1f2329;
  line-height: 1.65;
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 24px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.spec-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: #1f2329;
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.spec-check {
  flex: 0 0 auto;
  margin-top: 3px;
  color: var(--el-color-success);
  font-size: var(--geo-font-size-base);
}

.spec-item b {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.competitor-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 10px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.competitor-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fff;
}

.competitor-logo {
  display: grid;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 8px;
  color: #fff;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.competitor-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.competitor-info strong {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.competitor-info small {
  color: #1f2329;
  font-size: var(--geo-font-size-base);
  line-height: 1.5;
}

.term-group {
  margin-bottom: 10px;
}

.term-group:last-child {
  margin-bottom: 0;
}

.term-label {
  margin: 0 0 6px;
  color: #1f2329;
  font-size: var(--geo-font-size-base);
}

.term-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.term-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  font-size: var(--geo-font-size-base);
  line-height: 22px;
  transition: background-color 0.15s ease;
}

.term-chip--primary {
  font-weight: 500;
}

.term-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.research-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.research-actions :deep(.el-button) {
  font-size: var(--geo-font-size-base);
}

@media (max-width: 720px) {
  .spec-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
