<template>
  <div class="sidebar-container">
    <ElScrollbar
      wrap-class="scrollbar-wrapper"
      class="pc"
    >
      <ElMenu
        unique-opened
        router
        :collapse="isCollapse"
        :collapse-transition="false"
        :default-active="defaultActive"
        popper-class="menu-scrollbar"
        popper-effect="light"
        class="outer-most select-none"
      >
        <template
          v-for="item in menuLists"
          :key="item.menu_id"
        >
          <ElMenuItem
            v-if="!item.children?.length && item.is_visible"
            :index="item.path"
            :route="{ path: item.path }"
            class="submenu-title-noDropdown outer-most select-none"
          >
            <span class="menu-label">{{ item.menu_name }}</span>
          </ElMenuItem>
          <ElSubMenu
            v-else
            v-show="item.is_visible"
            :index="String(item.menu_id)"
            class="outer-most"
          >
            <template #title>
              <span class="menu-label">{{ item.menu_name }}</span>
            </template>
            <ElMenuItem
              v-for="child in item.children"
              :key="child.menu_id"
              v-show="child.is_visible"
              :index="child.path"
              :route="{ path: child.path }"
              class="submenu-title-noDropdown outer-most select-none"
            >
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
import { ElScrollbar, ElMenu, ElMenuItem, ElSubMenu } from "element-plus";
import { menuLists } from "../../stores/modules/menu.js";
import {
  sidebarCollapsed,
  toggleSidebar,
} from "../../stores/modules/layout.js";

const route = useRoute();
const isCollapse = computed(() => sidebarCollapsed.value);
const defaultActive = ref(route.path);

watch(
  () => route.path,
  (path) => {
    defaultActive.value = path;
  },
  { immediate: true },
);
</script>
