<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '210px'" class="layout-aside">
      <Sidebar :is-collapse="isCollapse" />
    </el-aside>
    <el-container class="layout-main-container">
      <el-header class="layout-header">
        <HeaderBar :is-collapse="isCollapse" @toggle-sidebar="toggleSidebar" />
      </el-header>
      <el-main class="layout-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Sidebar from './components/Sidebar.vue'
import HeaderBar from './components/HeaderBar.vue'

const isCollapse = ref(false)

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}
</script>

<style scoped>
.layout-container {
  width: 100%;
  height: 100vh;
}
.layout-aside {
  background-color: var(--sidebar-bg);
  transition: width 0.3s ease;
  overflow: hidden;
}
.layout-main-container {
  flex-direction: column;
  overflow: hidden;
}
.layout-header {
  height: var(--header-height);
  padding: 0;
  background: #fff;
  border-bottom: 1px solid var(--border-color);
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}
.layout-main {
  padding: 16px;
  overflow-y: auto;
  background-color: var(--bg-color);
}
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}
.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}
.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
