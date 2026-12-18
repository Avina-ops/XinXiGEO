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
      children: [
        {
          path: "/projects/monitor/:reportId",
          redirect: (to) => ({
            name: "visibilityReport",
            params: to.params,
          }),
        },
        {
          path: "/projects/visibility/:reportId",
          name: "visibilityReport",
          component: () => import("../views/VisibilityReport/index.vue"),
          meta: {
            title: "AI 可见性诊断报告",
            activeMenu: "/projects",
          },
        },
        {
          path: "/projects/visibility/:reportId/replies",
          name: "visibilityReplies",
          component: () => import("../views/VisibilityReplies/index.vue"),
          meta: {
            title: "回复明细",
            activeMenu: "/projects",
          },
        },
        {
          path: "/projects/visibility/:reportId/replies/:replyId",
          name: "visibilityReplyDetail",
          component: () => import("../views/VisibilityReplyDetail/index.vue"),
          meta: {
            title: "回复详情",
            activeMenu: "/projects",
          },
        },
        {
          path: "/projects/intent/:reportId",
          name: "intentReport",
          component: () => import("../views/IntentReport/index.vue"),
          meta: {
            title: "用户意图洞察报告",
            activeMenu: "/intent-reports",
          },
        },
      ],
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
      currentUser.value = resData.data.user;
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
