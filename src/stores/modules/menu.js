import { shallowRef } from "vue";
import resetRouter from "../../router/addRoutes.js";
import systemData from "../rotuer.js";

export const menuLists = shallowRef([]);

/**
 * 将同一份菜单用于路由注册和侧边栏展示。
 * @param {import("vue-router").Router} router 路由实例。
 * @param {Array} [menus] 默认使用本地菜单，也可传入接口返回的菜单树。
 * @returns {void}
 */
export const initializeMenus = (router, menus = systemData.userinfo.routes) => {
  resetRouter(router, menus);
  menuLists.value = menus;
};
