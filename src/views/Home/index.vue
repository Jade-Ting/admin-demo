<template>
  <div>
    <!-- 统计卡片 -->
    <el-row :gutter="16">
      <el-col :span="6" v-for="item in statCards" :key="item.title">
        <div class="flex items-center justify-between p-5 bg-white rounded" :style="{ borderTop: `3px solid ${item.color}` }">
          <div>
            <p class="text-sm text-text-secondary mb-2">{{ item.title }}</p>
            <p class="text-[28px] font-bold" :style="{ color: item.color }">{{ item.value }}</p>
          </div>
          <el-icon class="text-5xl opacity-20" :style="{ color: item.color }">
            <component :is="item.icon" />
          </el-icon>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="mt-5">
      <el-col :span="16">
        <div class="bg-white rounded p-5">
          <h3 class="text-base font-semibold mb-5 text-text-primary">访问趋势</h3>
          <div class="h-[300px] bg-[#fafafa] rounded flex items-center justify-center">
            <el-empty description="图表区域（可集成 ECharts）" />
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="bg-white rounded p-5">
          <h3 class="text-base font-semibold mb-5 text-text-primary">快捷操作</h3>
          <div class="grid grid-cols-2 gap-3">
            <el-button v-for="action in quickActions" :key="action.label" class="!flex !flex-col !items-center !h-20 !gap-2" @click="$router.push(action.path)">
              <el-icon><component :is="action.icon" /></el-icon>
              <span>{{ action.label }}</span>
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 最近动态 -->
    <div class="bg-white rounded p-5 mt-5">
      <h3 class="text-base font-semibold mb-5 text-text-primary">最近动态</h3>
      <el-timeline>
        <el-timeline-item
          v-for="(item, index) in activities"
          :key="index"
          :timestamp="item.time"
          placement="top"
        >
          <p>{{ item.content }}</p>
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { User, Document, ChatDotRound, TrendCharts } from '@element-plus/icons-vue'

const statCards = ref([
  { title: '用户总数', value: '12,846', color: '#409eff', icon: 'User' },
  { title: '订单数量', value: '3,256', color: '#67c23a', icon: 'Document' },
  { title: '消息通知', value: '128', color: '#e6a23c', icon: 'ChatDotRound' },
  { title: '数据指标', value: '98.6%', color: '#f56c6c', icon: 'TrendCharts' }
])

const quickActions = ref([
  { label: '用户管理', path: '/system/user', icon: 'User' },
  { label: '角色管理', path: '/system/role', icon: 'UserFilled' },
  { label: '菜单管理', path: '/system/menu', icon: 'Menu' },
  { label: '表单表格', path: '/form-table', icon: 'Document' },
  { label: '树形结构', path: '/tree-page', icon: 'Share' },
  { label: '数据大屏', path: '/data-screen', icon: 'DataAnalysis' },
  { label: '实时消息', path: '/message', icon: 'ChatDotRound' }
])

const activities = ref([
  { content: '管理员 新增了用户「张三」', time: '2024-01-15 10:30' },
  { content: '角色「编辑员」权限已更新', time: '2024-01-15 09:15' },
  { content: '系统菜单结构已调整', time: '2024-01-14 16:45' },
  { content: '用户「李四」修改了个人信息', time: '2024-01-14 14:20' },
  { content: '系统版本已更新至 v2.0.0', time: '2024-01-13 11:00' }
])
</script>

<style scoped>
</style>
