import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

const Layout = () => import("@/layout/index.vue");

/**
 * 公共路由（不需要权限）
 */
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/home",
    meta: {
      hidden: true,
    },
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login/index.vue"),
    meta: { title: "登录", hidden: true },
  },
  {
    path: "/home",
    name: "Home",
    component: Layout,
    redirect: "/home",
    meta: { title: "首页", icon: "HomeFilled", single: true },
    children: [
      {
        path: "",
        name: "HomeIndex",
        component: () => import("@/views/Home/index.vue"),
        meta: { title: "首页", icon: "HomeFilled" },
      },
    ],
  },
];

/**
 * 动态路由（需要权限）
 */
export const asyncRoutes: RouteRecordRaw[] = [
  {
    path: "/system",
    name: "System",
    component: Layout,
    meta: { title: "权限管理", icon: "Setting" },
    children: [
      {
        path: "user",
        name: "SystemUser",
        component: () => import("@/views/System/User.vue"),
        meta: { title: "用户管理", icon: "User" },
      },
      {
        path: "role",
        name: "SystemRole",
        component: () => import("@/views/System/Role.vue"),
        meta: { title: "角色管理", icon: "UserFilled" },
      },
      {
        path: "menu",
        name: "SystemMenu",
        component: () => import("@/views/System/Menu.vue"),
        meta: { title: "菜单管理", icon: "Menu" },
      },
    ],
  },
  {
    path: "/form-table",
    name: "FormTable",
    component: Layout,
    meta: { title: "表单表格", icon: "Document" },
    children: [
      {
        path: "",
        name: "FormTablePage",
        component: () => import("@/views/FormTable/index.vue"),
        meta: { title: "复杂表单+高级表格" },
      },
    ],
  },
  {
    path: "/tree-page",
    name: "TreePage",
    component: Layout,
    meta: { title: "树形结构", icon: "Share" },
    children: [
      {
        path: "",
        name: "TreePageIndex",
        component: () => import("@/views/TreePage/index.vue"),
        meta: { title: "BOM树形结构" },
      },
    ],
  },
  {
    path: "/data-screen",
    name: "DataScreen",
    component: Layout,
    meta: { title: "可视化大屏", icon: "DataAnalysis" },
    children: [
      {
        path: "",
        name: "DataScreenPage",
        component: () => import("@/views/DataScreen/index.vue"),
        meta: { title: "数据大屏" },
      },
    ],
  },
  {
    path: "/message",
    name: "Message",
    component: Layout,
    meta: { title: "实时消息", icon: "ChatDotRound" },
    children: [
      {
        path: "",
        name: "MessagePage",
        component: () => import("@/views/Message/index.vue"),
        meta: { title: "WebSocket消息" },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...constantRoutes, ...asyncRoutes],
});

export default router;
