<template>
  <div class="h-full flex flex-col bg-sidebar">
    <!-- Logo -->
    <div class="h-[--header-height] px-4 flex items-center overflow-hidden border-b border-sidebar-border">
      <div class="w-8 h-8 shrink-0 rounded-md bg-foreground flex items-center justify-center">
        <img src="/favicon.svg" alt="logo" class="w-5 h-5 brightness-0 invert" />
      </div>
      <span v-show="!isCollapse" class="ml-2.5 text-[15px] font-semibold text-foreground tracking-tight whitespace-nowrap">Admin Demo</span>
    </div>
    <!-- 菜单 -->
    <el-scrollbar class="flex-1 py-2">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="transparent"
        text-color=""
        active-text-color=""
        router
        class="sidebar-menu"
      >
        <template v-for="item in menuList" :key="item.path">
          <!-- 只有一个子菜单：显示为一级菜单 -->
          <el-menu-item
            v-if="item.children?.length === 1 && !item.children[0].children"
            :index="item.path + (item.children[0].path ? '/' + item.children[0].path : '')"
          >
            <el-icon v-if="item.meta?.icon"><component :is="item.meta.icon" /></el-icon>
            <span>{{ item.meta?.title }}</span>
          </el-menu-item>
          <!-- 多个子菜单 -->
          <el-sub-menu v-else-if="item.children?.length" :index="item.path">
            <template #title>
              <el-icon v-if="item.meta?.icon"><component :is="item.meta.icon" /></el-icon>
              <span>{{ item.meta?.title }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="item.path + '/' + child.path"
            >
              <el-icon v-if="child.meta?.icon"><component :is="child.meta.icon" /></el-icon>
              <span>{{ child.meta?.title }}</span>
            </el-menu-item>
          </el-sub-menu>
          <!-- 无子菜单 -->
          <el-menu-item v-else :index="item.path">
            <el-icon v-if="item.meta?.icon"><component :is="item.meta.icon" /></el-icon>
            <span>{{ item.meta?.title }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface Props {
  isCollapse: boolean
}

defineProps<Props>()

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)
const menuList = computed(() => {
  return router.options.routes
    .filter((r) => !r.meta?.hidden && r.path !== '/login')
    .map((r) => ({
      ...r,
      children: r.children?.filter((c) => !c.meta?.hidden)
    }))
    .filter((r) => r.children?.length || !r.meta?.hidden)
})
</script>

<style scoped>
@reference "tailwindcss";

/* 菜单项基础样式 */
:deep(.sidebar-menu) {
  border-right: none;
}

:deep(.sidebar-menu .el-menu-item),
:deep(.sidebar-menu .el-sub-menu__title) {
  height: 40px;
  line-height: 40px;
  margin: 2px 8px;
  padding: 0 12px !important;
  border-radius: 6px;
  color: oklch(0.556 0.009 285.75);
  font-size: 14px;
  font-weight: 450;
  transition: all 0.15s ease;
}

:deep(.sidebar-menu .el-menu-item:hover),
:deep(.sidebar-menu .el-sub-menu__title:hover) {
  background-color: oklch(0.97 0.001 285.94);
  color: oklch(0.205 0.006 285.75);
}

/* 激活态 */
:deep(.sidebar-menu .el-menu-item.is-active) {
  background-color: oklch(0.97 0.001 285.94);
  color: oklch(0.205 0.006 285.75);
  font-weight: 600;
}

:deep(.sidebar-menu .el-menu-item.is-active .el-icon) {
  color: oklch(0.205 0.006 285.75);
}

/* 图标 */
:deep(.sidebar-menu .el-icon) {
  color: oklch(0.556 0.009 285.75);
  font-size: 18px;
  margin-right: 10px;
  transition: color 0.15s ease;
}

:deep(.sidebar-menu .el-menu-item:hover .el-icon),
:deep(.sidebar-menu .el-sub-menu__title:hover .el-icon) {
  color: oklch(0.205 0.006 285.75);
}

/* 子菜单 */
:deep(.sidebar-menu .el-sub-menu .el-menu-item) {
  height: 36px;
  line-height: 36px;
  padding-left: 44px !important;
  font-size: 13px;
}

/* 展开箭头 */
:deep(.sidebar-menu .el-sub-menu__icon-arrow) {
  color: oklch(0.556 0.009 285.75);
}

/* 折叠态弹出菜单 */
:deep(.el-menu--popup) {
  border-radius: 8px !important;
  border: 1px solid oklch(0.922 0.004 285.82) !important;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05) !important;
  padding: 4px !important;
  min-width: 160px !important;
}

:deep(.el-menu--popup .el-menu-item) {
  height: 36px;
  line-height: 36px;
  margin: 2px 4px;
  padding: 0 12px !important;
  border-radius: 6px;
  color: oklch(0.556 0.009 285.75);
  font-size: 14px;
}

:deep(.el-menu--popup .el-menu-item:hover) {
  background-color: oklch(0.97 0.001 285.94);
  color: oklch(0.205 0.006 285.75);
}

:deep(.el-menu--popup .el-menu-item.is-active) {
  background-color: oklch(0.97 0.001 285.94);
  color: oklch(0.205 0.006 285.75);
  font-weight: 600;
}
</style>

