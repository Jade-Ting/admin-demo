<template>
  <div class="h-full px-6 flex items-center justify-between">
    <div class="flex items-center gap-4">
      <!-- 折叠按钮 -->
      <button
        class="inline-flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        @click="$emit('toggleSidebar')"
      >
        <el-icon class="text-[18px]">
          <Expand v-if="isCollapse" />
          <Fold v-else />
        </el-icon>
      </button>
      <!-- 面包屑 -->
      <el-breadcrumb separator="/">
        <el-breadcrumb-item
          v-for="item in breadcrumbs"
          :key="item.path"
          :to="item.path"
        >
          {{ item.meta?.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="flex items-center gap-1">
      <!-- 全屏 -->
      <button
        class="inline-flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        @click="toggleFullscreen"
      >
        <el-icon class="text-[18px]"><FullScreen /></el-icon>
      </button>
      <!-- 用户头像 -->
      <el-dropdown trigger="click" @command="handleCommand">
        <button
          class="inline-flex items-center gap-2 h-8 px-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <div class="w-6 h-6 rounded-full bg-foreground flex items-center justify-center">
            <span class="text-[11px] font-medium text-primary-foreground">A</span>
          </div>
          <span class="text-[13px] font-medium">Admin</span>
          <el-icon class="text-[12px]"><ArrowDown /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon class="mr-1"><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>
              <el-icon class="mr-1"><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Expand, Fold, FullScreen, ArrowDown, User, SwitchButton } from '@element-plus/icons-vue'

interface Props {
  isCollapse: boolean
}

defineProps<Props>()
defineEmits(['toggleSidebar'])

const route = useRoute()
const router = useRouter()

const breadcrumbs = computed(() => {
  return route.matched.filter((item) => item.meta?.title)
})

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    router.push('/login')
  }
}
</script>

<style scoped>
@reference "tailwindcss";

:deep(.el-breadcrumb) {
  line-height: var(--header-height);
}

:deep(.el-breadcrumb__inner) {
  color: oklch(0.556 0.009 285.75);
  font-weight: 450;
  font-size: 13px;
}

:deep(.el-breadcrumb__inner.is-link) {
  color: oklch(0.556 0.009 285.75);
  font-weight: 450;
}

:deep(.el-breadcrumb__inner.is-link:hover) {
  color: oklch(0.205 0.006 285.75);
}

:deep(.el-breadcrumb__separator) {
  color: oklch(0.708 0.006 285.75);
}

:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: oklch(0.205 0.006 285.75);
  font-weight: 500;
}
</style>

