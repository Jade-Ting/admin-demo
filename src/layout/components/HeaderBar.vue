<template>
  <div class="header-bar flex-between">
    <div class="header-left flex">
      <!-- 折叠按钮 -->
      <el-icon class="collapse-btn" @click="$emit('toggleSidebar')">
        <Expand v-if="isCollapse" />
        <Fold v-else />
      </el-icon>
      <!-- 面包屑 -->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item
          v-for="item in breadcrumbs"
          :key="item.path"
          :to="item.path"
        >
          {{ item.meta?.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="header-right flex">
      <!-- 全屏 -->
      <el-icon class="header-icon" @click="toggleFullscreen">
        <FullScreen />
      </el-icon>
      <!-- 用户头像 -->
      <el-dropdown trigger="click" @command="handleCommand">
        <div class="user-info flex-center">
          <el-avatar :size="30" src="" class="user-avatar">
            <span>U</span>
          </el-avatar>
          <span class="username">Admin</span>
          <el-icon><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">个人中心</el-dropdown-item>
            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Expand, Fold, FullScreen, ArrowDown } from '@element-plus/icons-vue'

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
.header-bar {
  height: 100%;
  padding: 0 16px;
}
.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: 16px;
}
.collapse-btn:hover {
  color: var(--primary-color);
}
.breadcrumb {
  line-height: var(--header-height);
}
.header-icon {
  font-size: 18px;
  cursor: pointer;
  margin-right: 16px;
}
.header-icon:hover {
  color: var(--primary-color);
}
.user-info {
  cursor: pointer;
  gap: 8px;
}
.user-avatar {
  background: var(--primary-color);
  color: #fff;
  font-size: 14px;
}
.username {
  font-size: 14px;
}
</style>
