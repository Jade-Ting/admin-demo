<template>
  <el-container class="w-full h-screen">
    <el-aside :width="isCollapse ? '60px' : '240px'" class="bg-sidebar border-r border-sidebar-border transition-[width] duration-300 overflow-hidden">
      <Sidebar :is-collapse="isCollapse" />
    </el-aside>
    <el-container class="flex-col overflow-hidden">
      <el-header class="h-[--header-height] p-0 bg-white border-b border-border">
        <HeaderBar :is-collapse="isCollapse" @toggle-sidebar="toggleSidebar" />
      </el-header>
      <el-main class="p-6 overflow-y-auto bg-bg">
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
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.2s ease;
}
.fade-transform-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.fade-transform-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>

