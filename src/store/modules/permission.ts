import { defineStore } from "pinia";
import { ref } from "vue";
import { type RouteRecordRaw } from "vue-router";
import { asyncRoutes } from "@/router";

/**
 * 递归过滤有权限的路由
 */
function filterAsyncRoutes(
  routes: RouteRecordRaw[],
  roles: string[],
): RouteRecordRaw[] {
  const filtered: RouteRecordRaw[] = [];
  routes.forEach((route) => {
    const tmp = { ...route };
    if (hasPermission(roles, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, roles);
      }
      filtered.push(tmp);
    }
  });
  return filtered;
}

function hasPermission(roles: string[], route: RouteRecordRaw): boolean {
  if (route.meta?.roles) {
    return roles.some((role) => (route.meta!.roles as string[]).includes(role));
  }
  return true;
}

export const usePermissionStore = defineStore("permission", () => {
  /** 菜单列表（侧边栏使用） */
  const menuList = ref<RouteRecordRaw[]>([]);
  /** 动态添加的路由 */
  const addedRoutes = ref<RouteRecordRaw[]>([]);

  /** 生成可访问的路由 */
  const generateRoutes = (roles: string[] = ["admin"]) => {
    let accessedRoutes: RouteRecordRaw[];
    if (roles.includes("admin")) {
      accessedRoutes = asyncRoutes;
    } else {
      accessedRoutes = filterAsyncRoutes(asyncRoutes, roles);
    }
    menuList.value = accessedRoutes;
    addedRoutes.value = accessedRoutes;
    return accessedRoutes;
  };

  return {
    menuList,
    addedRoutes,
    generateRoutes,
  };
});
