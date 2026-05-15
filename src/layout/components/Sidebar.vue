<template>
  <div class="sidebar-container">
    <!-- Logo -->
    <div class="sidebar-logo flex-center">
      <img src="/favicon.svg" alt="logo" class="logo-img" />
      <span v-show="!isCollapse" class="logo-title">Admin Demo</span>
    </div>
    <!-- 菜单 -->
    <el-scrollbar>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        router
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
.sidebar-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.sidebar-logo {
  height: var(--header-height);
  padding: 0 16px;
  background-color: #263445;
  overflow: hidden;
}
.logo-img {
  width: 32px;
  height: 32px;
}
.logo-title {
  margin-left: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  white-space: nowrap;
}
.el-scrollbar {
  flex: 1;
}
:deep(.el-menu) {
  border-right: none;
}
</style>
