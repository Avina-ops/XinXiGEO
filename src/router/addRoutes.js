const views = import.meta.glob("../views/*/index.vue");
let removeRoutes = [];

/**
 * 根据菜单替换布局下的业务路由，保留静态入口。
 * @param {import("vue-router").Router} router 路由实例。
 * @param {Array} menus 当前菜单树。
 * @returns {void}
 */
const resetRouter = (router, menus) => {
  const routes = [];
  const collect = (items) => {
    for (const item of items) {
      if (item.permission === "Content" || item.menu_type === "menu") {
        const component = views[`../views/${item.component}/index.vue`];
        if (!component) throw new Error(`找不到菜单页面：${item.component}`);
        routes.push({
          name: item.menu_code,
          path: item.path,
          component,
          meta: { title: item.menu_name },
        });
      }
      if (item.children?.length) collect(item.children);
    }
  };
  collect(menus);
  removeRoutes.forEach((remove) => remove());
  removeRoutes = routes.map((route) => router.addRoute("index", route));
};

export default resetRouter;
