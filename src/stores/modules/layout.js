import { shallowRef } from "vue";

/** 侧边栏是否收起，供顶栏、侧边菜单和主区域共用。 */
export const sidebarCollapsed = shallowRef(false);

/** 切换侧边栏展开状态。 */
export const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};

/** 并发请求全部结束后再关闭全局进度提示。 */
export const pendingRequests = shallowRef(0);
