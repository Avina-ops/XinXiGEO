<template>
  <div class="sidebar-container">
    <!-- 侧边栏 -->
    <ElScrollbar class="pc">
      <ElMenu
        unique-opened
        router
        :collapse="isCollapse"
        :collapse-transition="false"
        :default-active="defaultActive"
        popper-effect="light"
        class="select-none"
      >
        <template
          v-for="item in menuLists"
          :key="item.menu_id"
        >
          <ElMenuItem
            v-if="!item.children?.length && item.is_visible"
            :index="item.path"
            class="submenu-title-noDropdown select-none"
          >
            <ElIcon class="menu-icon">
              <component :is="getMenuIcon(item.menu_code)" />
            </ElIcon>
            <span class="menu-label">{{ item.menu_name }}</span>
          </ElMenuItem>
          <ElSubMenu
            v-else
            v-show="item.is_visible"
            :index="String(item.menu_id)"
          >
            <template #title>
              <ElIcon class="menu-icon">
                <component :is="getMenuIcon(item.menu_code)" />
              </ElIcon>
              <span class="menu-label">{{ item.menu_name }}</span>
            </template>
            <ElMenuItem
              v-for="child in item.children"
              :key="child.menu_id"
              v-show="child.is_visible"
              :index="child.path"
              class="submenu-title-noDropdown select-none"
            >
              <ElIcon class="menu-icon">
                <component :is="getMenuIcon(child.menu_code)" />
              </ElIcon>
              <span class="menu-label">{{ child.menu_name }}</span>
            </ElMenuItem>
          </ElSubMenu>
        </template>
      </ElMenu>
    </ElScrollbar>
    <div class="left-collapse">
      <div class="left-collapse-controls">
        <button
          class="collapse-button"
          type="button"
          :aria-label="isCollapse ? '展开菜单' : '收起菜单'"
          @click="toggleSidebar"
        >
          <span aria-hidden="true">{{ isCollapse ? "»" : "«" }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import {
  ElScrollbar,
  ElMenu,
  ElMenuItem,
  ElSubMenu,
  ElIcon,
} from "element-plus";
import {
  House,
  DataAnalysis,
  Search,
  Document,
  Setting,
  Aim,
  EditPen,
  Promotion,
  TrendCharts,
  Menu,
  Fold,
  Expand,
} from "@element-plus/icons-vue";
import { menuLists } from "../../stores/modules/menu.js";
import {
  sidebarCollapsed,
  toggleSidebar,
} from "../../stores/modules/layout.js";

const menuIcons = {
  home: House,
  geo: DataAnalysis,
  intentInsight: Aim,
  brandResearch: Search,
  questionBank: EditPen,
  reports: Document,
  intentReports: DataAnalysis,
  demandInsight: Aim,
  projects: TrendCharts,
  optimize: Setting,
  optimization: Aim,
  contentProduction: EditPen,
  mediaDelivery: Promotion,
  optimizationResults: TrendCharts,
};

const getMenuIcon = (code) => menuIcons[code] || Menu;

const route = useRoute();
const isCollapse = computed(() => sidebarCollapsed.value);
const defaultActive = ref(route.path);

watch(
  () => route.path,
  (path) => {
    defaultActive.value = route.meta.activeMenu || path;
  },
  { immediate: true },
);
</script>
