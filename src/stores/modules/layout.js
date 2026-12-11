import { shallowRef } from "vue";

/** 侧边栏是否收起，供顶栏、侧边菜单和主区域共用。 */
export const sidebarCollapsed = shallowRef(false);

/** 切换侧边栏展开状态。 */
export const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};
