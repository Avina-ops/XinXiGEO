<template>
  <!-- 手机端抽屉菜单 -->
  <ElDrawer
    v-model="mobileMenuVisible"
    class="mobile-drawer"
    direction="ltr"
    size="240px"
    :with-header="false"
  >
    <ElMenu
      unique-opened
      :default-active="defaultActive"
      popper-effect="light"
      class="drawer-menu select-none"
      @select="selectMenu"
    >
      <template
        v-for="item in menuLists"
        :key="item.menu_id"
      >
        <ElMenuItem
          v-if="!item.children?.length && item.is_visible"
          :index="item.path"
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
          >
            <ElIcon class="menu-icon">
              <component :is="getMenuIcon(child.menu_code)" />
            </ElIcon>
            <span class="menu-label">{{ child.menu_name }}</span>
          </ElMenuItem>
        </ElSubMenu>
      </template>
    </ElMenu>
  </ElDrawer>
  <div class="sidebar-container">
    <!-- 侧边栏 -->
    <ElScrollbar class="pc">
      <ElMenu
        unique-opened
        @select="selectMenu"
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
            <template v-if="item.menu_code === 'visibilityGroup'">
              <ElMenuItem
                v-for="section in visibilityNavigation.sections"
                :key="section.key"
                :index="'#' + section.key"
                class="submenu-title-noDropdown select-none"
              >
                <ElIcon class="menu-icon">
                  <Loading
                    v-if="pendingSection === '#' + section.key"
                    class="is-loading"
                  />
                  <component
                    v-else
                    :is="getMenuIcon(section.key)"
                  />
                </ElIcon>
                <span class="menu-label">{{ section.name }}</span>
              </ElMenuItem>
              <ElMenuItem
                index="replies"
                class="submenu-title-noDropdown select-none"
              >
                <ElIcon class="menu-icon">
                  <Loading
                    v-if="pendingSection === 'replies'"
                    class="is-loading"
                  />
                  <component
                    v-else
                    :is="getMenuIcon('replies')"
                  />
                </ElIcon>
                <span class="menu-label">回复明细</span>
              </ElMenuItem>
            </template>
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
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ElMessage,
  ElDrawer,
  ElScrollbar,
  ElMenu,
  ElMenuItem,
  ElSubMenu,
  ElIcon,
} from "element-plus";
import {
  House,
  Loading,
  Document,
  DocumentChecked,
  Histogram,
  PieChart,
  Link,
  Connection,
  ShoppingBag,
  DataAnalysis,
  Search,
  Setting,
  Aim,
  EditPen,
  Promotion,
  TrendCharts,
  Tickets,
  Menu,
} from "@element-plus/icons-vue";
import { multiTags } from "../../stores/modules/tags.js";
import { visibilityNavigation } from "../../stores/modules/visibilityNavigation.js";
import { menuLists } from "../../stores/modules/menu.js";
import {
  mobileMenuVisible,
  sidebarCollapsed,
  toggleSidebar,
} from "../../stores/modules/layout.js";

const menuIcons = {
  home: House,
  geo: DataAnalysis,
  intentInsight: Aim,
  brandResearch: Search,
  questionBank: EditPen,
  intentGroup: DataAnalysis,
  intentReports: Document,
  demandInsight: Aim,
  visibilityGroup: TrendCharts,
  projects: Document,
  overview: DataAnalysis,
  quality: DocumentChecked,
  exposure: Histogram,
  sentiment: PieChart,
  citation: Link,
  direct: Connection,
  card: ShoppingBag,
  replies: Tickets,
  optimize: Setting,
  optimization: Aim,
  contentProduction: EditPen,
  mediaDelivery: Promotion,
  optimizationResults: TrendCharts,
};

const getMenuIcon = (code) => menuIcons[code] || Menu;

const route = useRoute();
const isCollapse = computed(() => sidebarCollapsed.value);
const router = useRouter();
const defaultActive = computed(() => {
  if (route.name === "visibilityReplies") return "replies";
  if (route.name !== "visibilityReport")
    return route.meta.activeMenu || route.path;
  const { sections, activeIndex } = visibilityNavigation;
  return "#" + sections[activeIndex]?.key;
});

const pendingSection = ref("");
let selection = 0;
const findReportId = async (id, pendingKey) => {
  const openReport = multiTags.value.findLast(
    (tag) => router.resolve(tag.path).name === "visibilityReport",
  );
  let reportId =
    route.name === "visibilityReport" || route.name === "visibilityReplies"
      ? route.params.reportId
      : openReport && router.resolve(openReport.path).params.reportId;
  if (reportId) return reportId;
  try {
    pendingSection.value = pendingKey;
    const { getProjectList } = await import("../../apis/project.js");
    if (id !== selection) return "";
    const response = await getProjectList({
      page: 1,
      page_size: 1,
      project_status: "completed",
    });
    if (id !== selection) return "";
    if (response.code !== 200) throw new Error(response.message);
    return response.data?.lists?.[0]?.report_id || "";
  } catch (error) {
    if (id !== selection) return "";
    ElMessage.error(error.message || "获取诊断报告失败，请从列表重试。");
    return "";
  } finally {
    if (id === selection) pendingSection.value = "";
  }
};

const selectMenu = async (path) => {
  mobileMenuVisible.value = false;
  if (pendingSection.value === path) return;
  pendingSection.value = "";
  const id = ++selection;
  if (!path.startsWith("#") && path !== "replies") return router.push(path);
  if (path === "replies") {
    const reportId = await findReportId(id, path);
    if (id !== selection) return;
    if (!reportId) return router.push("/projects");
    return router.push({
      name: "visibilityReplies",
      params: { reportId },
    });
  }
  if (route.name === "visibilityReport") {
    visibilityNavigation.target = path;
    return;
  }
  const reportId = await findReportId(id, path);
  if (id !== selection) return;
  if (!reportId) return router.push("/projects");
  return router.push({
    name: "visibilityReport",
    params: { reportId },
    hash: path,
  });
};

const cancelSelection = () => {
  selection++;
  pendingSection.value = "";
};

onBeforeUnmount(cancelSelection);

watch(() => route.fullPath, cancelSelection);
</script>

<style scoped>
/* 手机端抽屉：沿用侧栏的一级、二级菜单结构 */
.mobile-drawer :deep(.el-drawer__body) {
  padding: 8px;
}

.mobile-drawer :deep(.el-menu) {
  border-right: 0;
}

.mobile-drawer :deep(.el-menu-item),
.mobile-drawer :deep(.el-sub-menu__title) {
  height: 44px;
  margin: 2px 0;
  border-radius: 8px;
  color: #64748b;
}

.mobile-drawer :deep(.el-menu-item.is-active) {
  background: #3563ed;
  color: #fff;
}

.mobile-drawer :deep(.menu-icon) {
  margin-right: 10px;
}
</style>
