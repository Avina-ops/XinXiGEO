<template>
  <div class="tags-view">
    <ElTabs
      v-model="curTabKey"
      type="border-card"
      closable
      @tab-click="clickTab"
      @tab-remove="removeTab"
    >
      <ElTabPane
        v-for="item in multiTags"
        :key="item.path"
        :label="item.title"
        :name="item.path"
        :closable="item.path !== HOME_TAG.path"
      />
    </ElTabs>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElTabs, ElTabPane } from "element-plus";
import {
  addTag,
  HOME_TAG,
  multiTags,
  removeTag,
} from "../../stores/modules/tags.js";

const route = useRoute();
const router = useRouter();
const curTabKey = ref("");

const clickTab = (pane) => {
  const tab = multiTags.value.find((item) => item.path === pane.paneName);
  if (tab) router.push({ path: tab.path });
};

const removeTab = (path) => {
  if (path === HOME_TAG.path) return;
  const wasActive = curTabKey.value === path;
  removeTag(path);
  if (wasActive) {
    const last = multiTags.value.at(-1);
    if (last) router.push({ path: last.path });
  }
};

watch(
  () => route.fullPath,
  () => {
    if (!route.meta.title) return;
    addTag({ path: route.path, title: route.meta.title });
    curTabKey.value = route.path;
  },
  { immediate: true },
);
</script>

<style scoped>
.tags-view {
  position: relative;
  z-index: 20;
  width: 100%;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  background: #fff;
  box-shadow: 0 0 1px var(--geo-theme-color);
}

:deep(.el-tabs__content) {
  display: none;
}

:deep(.el-tabs) {
  height: 34px;
  border: none;
  background: #fff;
}

:deep(.el-tabs__header) {
  margin: 0;
  border-bottom: none !important;
  background-color: #fff !important;
}

:deep(.el-tabs__item) {
  position: relative;
  height: 34px;
  margin: 0 auto 0 -1px !important;
  padding: 0 32px 0 14px !important;
  color: var(--geo-theme-color) !important;
}

:deep(.el-tabs__item.is-active) {
  color: var(--geo-color-primary) !important;
  box-shadow: 0 0 0.7px #888;
}

:deep(.el-tabs__item:first-child) {
  padding: 0 14px !important;
}

:deep(.el-tabs__item:last-child) {
  margin-right: 0;
}

:deep(.el-tabs__nav-prev),
:deep(.el-tabs__nav-next) {
  font-size: var(--geo-font-size-base);
  line-height: 38px;
}
</style>
