<template>
  <div class="data-screen">
    <!-- 顶部标题 -->
    <div class="screen-header flex-center">
      <h1 class="screen-title">数据可视化大屏</h1>
    </div>

    <!-- 统计指标 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :span="6" v-for="item in statList" :key="item.label">
        <div class="stat-box">
          <div class="stat-value" :style="{ color: item.color }">{{ item.value }}</div>
          <div class="stat-label">{{ item.label }}</div>
          <div class="stat-trend" :class="item.trend > 0 ? 'up' : 'down'">
            {{ item.trend > 0 ? '↑' : '↓' }} {{ Math.abs(item.trend) }}%
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="8">
        <div class="chart-box">
          <h3 class="chart-title">设备分布</h3>
          <div class="chart-placeholder flex-center">
            <div class="mock-chart pie-chart">
              <div class="pie-segment" style="--start: 0; --end: 120; --color: #409eff;"></div>
              <div class="pie-segment" style="--start: 120; --end: 210; --color: #67c23a;"></div>
              <div class="pie-segment" style="--start: 210; --end: 280; --color: #e6a23c;"></div>
              <div class="pie-segment" style="--start: 280; --end: 360; --color: #f56c6c;"></div>
            </div>
            <div class="pie-legend">
              <span v-for="(item, i) in pieData" :key="i" class="legend-item">
                <i class="legend-dot" :style="{ background: item.color }"></i>
                {{ item.label }} {{ item.value }}%
              </span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="16">
        <div class="chart-box">
          <h3 class="chart-title">访问趋势</h3>
          <div class="chart-placeholder">
            <div class="bar-chart">
              <div class="bar-item" v-for="(item, i) in barData" :key="i">
                <div class="bar-fill" :style="{ height: item.value + '%' }"></div>
                <span class="bar-label">{{ item.label }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <div class="chart-box">
          <h3 class="chart-title">实时数据流</h3>
          <div class="chart-placeholder">
            <div class="line-chart">
              <svg viewBox="0 0 400 150" class="line-svg">
                <polyline
                  :points="linePoints"
                  fill="none"
                  stroke="#409eff"
                  stroke-width="2"
                />
              </svg>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-box">
          <h3 class="chart-title">系统状态</h3>
          <div class="system-status">
            <div class="status-item" v-for="item in systemStatus" :key="item.label">
              <div class="status-header flex-between">
                <span class="status-label">{{ item.label }}</span>
                <span class="status-value">{{ item.value }}%</span>
              </div>
              <el-progress
                :percentage="item.value"
                :stroke-width="12"
                :color="item.value > 80 ? '#f56c6c' : item.value > 60 ? '#e6a23c' : '#67c23a'"
                :show-text="false"
              />
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const statList = ref([
  { label: '设备总数', value: '8,642', color: '#409eff', trend: 12.5 },
  { label: '在线设备', value: '7,218', color: '#67c23a', trend: 8.3 },
  { label: '告警数量', value: '156', color: '#f56c6c', trend: -5.2 },
  { label: '数据吞吐', value: '2.4TB', color: '#e6a23c', trend: 15.8 }
])

const pieData = ref([
  { label: '终端设备', value: 33, color: '#409eff' },
  { label: '传感器', value: 25, color: '#67c23a' },
  { label: '网关', value: 19, color: '#e6a23c' },
  { label: '其他', value: 23, color: '#f56c6c' }
])

const barData = ref([
  { label: '1月', value: 45 },
  { label: '2月', value: 62 },
  { label: '3月', value: 78 },
  { label: '4月', value: 55 },
  { label: '5月', value: 88 },
  { label: '6月', value: 72 },
  { label: '7月', value: 95 },
  { label: '8月', value: 68 },
  { label: '9月', value: 82 },
  { label: '10月', value: 90 },
  { label: '11月', value: 75 },
  { label: '12月', value: 85 }
])

const lineData = ref([30, 45, 35, 60, 50, 70, 55, 80, 65, 90, 75, 85, 70, 95])
const linePoints = computed(() => {
  return lineData.value
    .map((v, i) => `${(i / (lineData.value.length - 1)) * 400},${150 - v * 1.4}`)
    .join(' ')
})

const systemStatus = ref([
  { label: 'CPU 使用率', value: 72 },
  { label: '内存使用率', value: 58 },
  { label: '磁盘使用率', value: 85 },
  { label: '网络带宽', value: 45 }
])
</script>

<style scoped>
.data-screen {
  min-height: calc(100vh - 120px);
  background: #0d1b2a;
  padding: 16px;
  border-radius: 8px;
  color: #e0e6ed;
}
.screen-header {
  height: 60px;
  margin-bottom: 16px;
}
.screen-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(90deg, #409eff, #67c23a);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: 6px;
}
.stat-box {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 20px;
  text-align: center;
}
.stat-value {
  font-size: 32px;
  font-weight: 700;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}
.stat-trend {
  font-size: 12px;
  margin-top: 8px;
}
.stat-trend.up {
  color: #67c23a;
}
.stat-trend.down {
  color: #f56c6c;
}
.chart-row {
  margin-top: 16px;
}
.chart-box {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 20px;
}
.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #e0e6ed;
}
.chart-placeholder {
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30px;
}
/* 饼图模拟 */
.pie-chart {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: conic-gradient(
    #409eff 0deg 120deg,
    #67c23a 120deg 210deg,
    #e6a23c 210deg 280deg,
    #f56c6c 280deg 360deg
  );
  position: relative;
}
.pie-chart::after {
  content: '';
  position: absolute;
  top: 30%;
  left: 30%;
  width: 40%;
  height: 40%;
  background: #0d1b2a;
  border-radius: 50%;
}
.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #c0c4cc;
}
.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}
/* 柱状图模拟 */
.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 200px;
  padding: 0 10px;
}
.bar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
}
.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, #409eff, rgba(64, 158, 255, 0.3));
  border-radius: 4px 4px 0 0;
  transition: height 0.6s ease;
  min-height: 4px;
}
.bar-label {
  font-size: 11px;
  color: #909399;
  margin-top: 6px;
}
/* 折线图 */
.line-chart {
  width: 100%;
  height: 100%;
}
.line-svg {
  width: 100%;
  height: 150px;
}
/* 系统状态 */
.system-status {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px 0;
}
.status-header {
  margin-bottom: 6px;
}
.status-label {
  font-size: 14px;
  color: #c0c4cc;
}
.status-value {
  font-size: 14px;
  font-weight: 600;
  color: #e0e6ed;
}
</style>
