import { onBeforeUnmount } from "vue";
import { sidebarCollapsed } from "../stores/modules/layout.js";

/** 触发侧栏自动折叠的视口宽度上限，单位像素。 */
const COLLAPSE_BREAKPOINT = 1024;

/**
 * 小屏视口下自动折叠侧栏，避免笔记本和平板出现全局横向溢出。
 * 只在视口小于断点时折叠，不在宽屏时强制展开，以免覆盖用户手动切换的状态。
 * 组件卸载时移除 resize 监听。
 * @returns {void}
 */
export const useResponsiveSidebar = () => {
  /** 根据当前视口宽度同步折叠状态。 */
  const syncCollapsed = () => {
    if (window.innerWidth < COLLAPSE_BREAKPOINT) {
      sidebarCollapsed.value = true;
    }
  };

  syncCollapsed();
  window.addEventListener("resize", syncCollapsed);
  onBeforeUnmount(() => {
    window.removeEventListener("resize", syncCollapsed);
  });
};
