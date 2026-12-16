<template>
  <div class="tags-view">
    <!-- 标签栏 -->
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
  const tag = multiTags.value.find((item) => item.path === pane.paneName);
  router.push(tag?.fullPath || pane.paneName);
};

const removeTab = (path) => {
  if (path === HOME_TAG.path) return;
  const wasActive = curTabKey.value === path;
  removeTag(path);
  if (wasActive) {
    const last = multiTags.value.at(-1);
    if (last) router.push(last.fullPath || last.path);
  }
};

watch(
  () => route.fullPath,
  () => {
    if (!route.meta.title) return;
    addTag({
      path: route.path,
      title: route.meta.title,
      fullPath:
        route.name === "visibilityReplies" ? route.fullPath : route.path,
    });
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
  border-bottom: 1px solid #e8ebf2;
  background: #f4f5f8;
}

:deep(.el-tabs__content) {
  display: none;
}

:deep(.el-tabs) {
  height: 40px;
  border: 0;
  background: transparent;
  box-shadow: none;
}

:deep(.el-tabs__header) {
  height: 40px;
  margin: 0;
  padding: 4px 10px;
  box-sizing: border-box;
  border: 0;
  background: transparent;
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs__item) {
  height: 30px;
  margin: 0 2px !important;
  padding: 0 12px !important;
  border: 0 !important;
  border-radius: 7px;
  color: #71809b !important;
  font-size: var(--geo-font-size-base);
  line-height: 30px;
}

:deep(.el-tabs__item.is-active) {
  background: #fff;
  color: #172033 !important;
  box-shadow: 0 2px 8px rgb(25 40 70 / 8%);
}

:deep(.el-tabs__nav-prev),
:deep(.el-tabs__nav-next) {
  line-height: 30px;
}
</style>
