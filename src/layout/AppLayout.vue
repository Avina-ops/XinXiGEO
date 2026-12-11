<template>
  <div class="layout-container">
    <HeadNavbar />
    <div :class="['layout-content', { hideSidebar: isCollapse }]">
      <MenuSidebar />
      <div class="main-container">
        <TagsNavbar />
        <section class="layout-main">
          <RouterView>
            <template #default="{ Component }">
              <ElScrollbar ref="scrollbarRef">
                <div class="main-content">
                  <component :is="Component" />
                </div>
              </ElScrollbar>
            </template>
          </RouterView>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";
import { ElScrollbar } from "element-plus";
import HeadNavbar from "./components/headNavbar.vue";
import MenuSidebar from "./components/menuSidebar.vue";
import TagsNavbar from "./components/tagsNavbar.vue";
import { sidebarCollapsed } from "../stores/modules/layout.js";
import { useResponsiveSidebar } from "../hooks/useResponsiveSidebar.js";

const route = useRoute();
const scrollbarRef = ref(null);
const isCollapse = computed(() => sidebarCollapsed.value);

useResponsiveSidebar();

watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    const wrap = scrollbarRef.value?.wrapRef;
    if (wrap) wrap.scrollTop = 0;
  },
  { immediate: true },
);
</script>

<style scoped>
.layout-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
}

.layout-content {
  width: 100%;
  height: calc(100vh - 48px);
}

.layout-main {
  height: calc(100vh - 82px);
}

.main-content {
  margin: var(--geo-page-margin);
}

:deep(.el-scrollbar) {
  height: 100%;
}
</style>
