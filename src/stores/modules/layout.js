import { shallowRef } from "vue";

/** 侧边栏是否收起，供顶栏、侧边菜单和主区域共用。 */
export const sidebarCollapsed = shallowRef(false);

/** 手机端抽屉菜单是否展开。 */
export const mobileMenuVisible = shallowRef(false);

/** 切换侧边栏展开状态。 */
export const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};

/** 切换手机端抽屉菜单。 */
export const toggleMobileMenu = () => {
  mobileMenuVisible.value = !mobileMenuVisible.value;
};

/** 并发请求全部结束后再关闭全局进度提示。 */
export const pendingRequests = shallowRef(0);
