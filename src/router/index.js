import { createRouter, createWebHistory } from "vue-router";
import AppLayout from "../layout/AppLayout.vue";

import { getAccount } from "../apis/account.js";
import { currentUser } from "../stores/modules/account.js";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      hidden: true,
      redirect: "/login",
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/Account/index.vue"),
      meta: { title: "账号登录", public: true },
    },
    {
      path: "/index",
      name: "index",
      component: AppLayout,
    },
  ],
});

router.beforeEach((to) => {
  if (to.meta.public) {
    if (to.path === "/login" && currentUser.value) return { name: "home" };
    return true;
  }
  return getAccount()
    .then((resData) => {
      currentUser.value = resData.user;
      return currentUser.value ? true : { name: "login" };
    })
    .catch(() => {
      currentUser.value = null;
      return { name: "login" };
    });
});

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · GEO 工作台`
    : "GEO 工作台";
});

export default router;
