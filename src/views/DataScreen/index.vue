<template>
  <div ref="screenRef" class="data-screen" :class="{ 'is-fullscreen': isFullscreen }">
    <!-- 统计指标 -->
    <div class="stat-row">
      <div class="stat-box" v-for="item in statList" :key="item.label">
        <div class="stat-icon" :style="{ background: item.iconBg }">
          <el-icon :size="22" :style="{ color: item.color }"><component :is="item.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value" :style="{ color: item.color }">{{ item.value }}</div>
          <div class="stat-label">{{ item.label }}</div>
        </div>
        <div class="stat-trend" :class="item.trend > 0 ? 'up' : 'down'">
          {{ item.trend > 0 ? '↑' : '↓' }} {{ Math.abs(item.trend) }}%
        </div>
      </div>
    </div>

    <!-- 核心数据区：左侧图表 + 中间地图 + 右侧图表 -->
    <div class="chart-row main-row">
      <!-- 左侧 -->
      <div class="chart-side">
        <div class="chart-box">
          <div class="chart-header">
            <h3 class="chart-title">访问趋势</h3>
            <div class="chart-actions">
              <span
                v-for="tab in ['日', '周', '月']"
                :key="tab"
                class="chart-tab"
                :class="{ active: activeTab === tab }"
                @click="activeTab = tab"
              >{{ tab }}</span>
            </div>
          </div>
          <div ref="lineChartRef" class="chart-container chart-sm" />
        </div>
        <div class="chart-box">
          <div class="chart-header">
            <h3 class="chart-title">区域数据排名</h3>
          </div>
          <div ref="barChartRef" class="chart-container chart-sm" />
        </div>
      </div>

      <!-- 中间地图 -->
      <div class="chart-box map-box">
        <div class="chart-header">
          <h3 class="chart-title">全国设备分布</h3>
          <span class="chart-badge live">实时</span>
        </div>
        <div ref="mapChartRef" class="chart-container chart-map" />
      </div>

      <!-- 右侧 -->
      <div class="chart-side">
        <div class="chart-box">
          <div class="chart-header">
            <h3 class="chart-title">设备分布</h3>
          </div>
          <div ref="pieChartRef" class="chart-container chart-sm" />
        </div>
        <div class="chart-box">
          <div class="chart-header">
            <h3 class="chart-title">多维能力分析</h3>
          </div>
          <div ref="radarChartRef" class="chart-container chart-sm" />
        </div>
      </div>
    </div>

    <!-- 底部图表 -->
    <div class="chart-row bottom-row">
      <div class="chart-box">
        <div class="chart-header">
          <h3 class="chart-title">流量来源</h3>
        </div>
        <div ref="roseChartRef" class="chart-container chart-xs" />
      </div>
      <div class="chart-box">
        <div class="chart-header">
          <h3 class="chart-title">实时数据监控</h3>
          <span class="chart-badge live">LIVE</span>
        </div>
        <div ref="gaugeChartRef" class="chart-container chart-xs" />
      </div>
      <div class="chart-box">
        <div class="chart-header">
          <h3 class="chart-title">系统资源状态</h3>
        </div>
        <div class="system-status">
          <div class="status-item" v-for="item in systemStatus" :key="item.label">
            <div class="status-top">
              <span class="status-label">{{ item.label }}</span>
              <span class="status-value" :style="{ color: getStatusColor(item.value) }">{{ item.value }}%</span>
            </div>
            <div class="status-bar">
              <div
                class="status-fill"
                :style="{ width: item.value + '%', background: getStatusColor(item.value) }"
              />
            </div>
          </div>
          <div class="status-grid">
            <div class="status-card" v-for="item in miniStats" :key="item.label">
              <div class="status-card-value" :style="{ color: item.color }">{{ item.value }}</div>
              <div class="status-card-label">{{ item.label }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import { FullScreen, Close, Monitor, Connection, Warning, Coin } from '@element-plus/icons-vue'
import { mapScatterData, topCities, CHINA_MAP_URL } from '@/assets/data/china-map'

// ============ 全屏功能 ============
const screenRef = ref<HTMLElement>()
const isFullscreen = ref(false)

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    screenRef.value?.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

const onFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
  // 全屏切换后重新调整图表大小
  nextTick(() => {
    resizeAllCharts()
  })
}

// ============ 数据 ============
const activeTab = ref('月')

const statList = ref([
  { label: '设备总数', value: '8,642', color: '#3b82f6', iconBg: 'rgba(59,130,246,0.1)', icon: 'Monitor', trend: 12.5 },
  { label: '在线设备', value: '7,218', color: '#10b981', iconBg: 'rgba(16,185,129,0.1)', icon: 'Connection', trend: 8.3 },
  { label: '告警数量', value: '156', color: '#ef4444', iconBg: 'rgba(239,68,68,0.1)', icon: 'Warning', trend: -5.2 },
  { label: '数据吞吐', value: '2.4TB', color: '#f59e0b', iconBg: 'rgba(245,158,11,0.1)', icon: 'Coin', trend: 15.8 }
])

const systemStatus = ref([
  { label: 'CPU 使用率', value: 72 },
  { label: '内存使用率', value: 58 },
  { label: '磁盘使用率', value: 85 },
  { label: '网络带宽', value: 45 }
])

const miniStats = ref([
  { label: '进程数', value: '186', color: '#3b82f6' },
  { label: '线程数', value: '1,204', color: '#10b981' },
  { label: '连接数', value: '3,527', color: '#f59e0b' },
  { label: '运行时间', value: '72d 4h', color: '#8b5cf6' }
])

const getStatusColor = (value: number) => {
  if (value > 80) return '#ef4444'
  if (value > 60) return '#f59e0b'
  return '#10b981'
}

// ============ ECharts ============
const lineChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
const barChartRef = ref<HTMLElement>()
const radarChartRef = ref<HTMLElement>()
const roseChartRef = ref<HTMLElement>()
const gaugeChartRef = ref<HTMLElement>()
const mapChartRef = ref<HTMLElement>()

let lineChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null
let radarChart: echarts.ECharts | null = null
let roseChart: echarts.ECharts | null = null
let gaugeChart: echarts.ECharts | null = null
let mapChart: echarts.ECharts | null = null

const chartInstances: echarts.ECharts[] = []

const resizeAllCharts = () => {
  chartInstances.forEach(chart => chart?.resize())
}

// 通用颜色
const COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb923c', '#2dd4bf', '#f472b6']

// 折线图 - 访问趋势
const initLineChart = () => {
  if (!lineChartRef.value) return
  lineChart = echarts.init(lineChartRef.value)
  chartInstances.push(lineChart)

  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const pvData = [2200, 3800, 4100, 3600, 5200, 7100, 6800, 7500, 6200, 8100, 9200, 8800]
  const uvData = [1200, 2100, 2400, 1900, 3100, 4200, 3800, 4500, 3600, 4900, 5600, 5200]
  const newData = [800, 1500, 1800, 1200, 2400, 3200, 2900, 3500, 2700, 3800, 4100, 3900]

  lineChart.setOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151', fontSize: 12 },
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)'
    },
    legend: {
      data: ['页面访问量', '独立访客', '新增用户'],
      textStyle: { color: '#6b7280', fontSize: 12 },
      top: 0,
      right: 0,
      icon: 'roundRect',
      itemWidth: 12,
      itemHeight: 3
    },
    grid: { top: 40, right: 16, bottom: 24, left: 48 },
    xAxis: {
      type: 'category',
      data: months,
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b7280', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280', fontSize: 11 }
    },
    series: [
      {
        name: '页面访问量',
        type: 'line',
        data: pvData,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2.5, color: '#3b82f6' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59,130,246,0.25)' },
            { offset: 1, color: 'rgba(59,130,246,0.01)' }
          ])
        }
      },
      {
        name: '独立访客',
        type: 'line',
        data: uvData,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: '#10b981' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(16,185,129,0.18)' },
            { offset: 1, color: 'rgba(16,185,129,0.01)' }
          ])
        }
      },
      {
        name: '新增用户',
        type: 'line',
        data: newData,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: '#8b5cf6', type: 'dashed' }
      }
    ]
  })
}

// 饼图 - 设备分布
const initPieChart = () => {
  if (!pieChartRef.value) return
  pieChart = echarts.init(pieChartRef.value)
  chartInstances.push(pieChart)

  pieChart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151', fontSize: 12 }
    },
    legend: {
      orient: 'vertical',
      right: 8,
      top: 'center',
      textStyle: { color: '#6b7280', fontSize: 12 },
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 14
    },
    series: [{
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#374151' },
        itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0,0,0,0.12)' }
      },
      data: [
        { value: 2848, name: '终端设备', itemStyle: { color: '#3b82f6' } },
        { value: 2156, name: '传感器', itemStyle: { color: '#10b981' } },
        { value: 1640, name: '网关', itemStyle: { color: '#f59e0b' } },
        { value: 1998, name: '控制器', itemStyle: { color: '#ef4444' } }
      ]
    }]
  })
}

// 横向柱状图 - 区域数据排名
const initBarChart = () => {
  if (!barChartRef.value) return
  barChart = echarts.init(barChartRef.value)
  chartInstances.push(barChart)

  const regions = ['华东', '华南', '华北', '西南', '华中', '东北', '西北']
  const values = [4280, 3650, 3120, 2560, 2340, 1890, 1520]

  barChart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151', fontSize: 12 }
    },
    grid: { top: 8, right: 48, bottom: 8, left: 56 },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280', fontSize: 11 }
    },
    yAxis: {
      type: 'category',
      data: regions.reverse(),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#6b7280', fontSize: 12 }
    },
    series: [{
      type: 'bar',
      data: values.reverse(),
      barWidth: 14,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: 'rgba(59,130,246,0.3)' },
          { offset: 1, color: '#3b82f6' }
        ])
      },
      label: {
        show: true,
        position: 'right',
        color: '#6b7280',
        fontSize: 11
      }
    }]
  })
}

// 雷达图 - 多维能力分析
const initRadarChart = () => {
  if (!radarChartRef.value) return
  radarChart = echarts.init(radarChartRef.value)
  chartInstances.push(radarChart)

  radarChart.setOption({
    tooltip: {
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151', fontSize: 12 }
    },
    legend: {
      data: ['当前能力', '目标能力'],
      textStyle: { color: '#6b7280', fontSize: 12 },
      bottom: 0,
      icon: 'roundRect',
      itemWidth: 12,
      itemHeight: 3
    },
    radar: {
      indicator: [
        { name: '计算能力', max: 100 },
        { name: '存储能力', max: 100 },
        { name: '网络吞吐', max: 100 },
        { name: '安全防护', max: 100 },
        { name: '智能分析', max: 100 },
        { name: '稳定可靠', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: '#6b7280', fontSize: 11 },
      splitLine: { lineStyle: { color: '#e5e7eb' } },
      splitArea: { show: true, areaStyle: { color: ['rgba(59,130,246,0.02)', 'rgba(59,130,246,0.04)', 'rgba(59,130,246,0.02)', 'rgba(59,130,246,0.04)'] } },
      axisLine: { lineStyle: { color: '#e5e7eb' } }
    },
    series: [{
      type: 'radar',
      data: [
        {
          value: [85, 72, 90, 68, 78, 92],
          name: '当前能力',
          lineStyle: { color: '#3b82f6', width: 2 },
          areaStyle: { color: 'rgba(59,130,246,0.15)' },
          itemStyle: { color: '#3b82f6' }
        },
        {
          value: [95, 88, 95, 90, 92, 98],
          name: '目标能力',
          lineStyle: { color: '#8b5cf6', width: 2, type: 'dashed' },
          areaStyle: { color: 'rgba(139,92,246,0.06)' },
          itemStyle: { color: '#8b5cf6' }
        }
      ]
    }]
  })
}

// 南丁格尔玫瑰图 - 流量来源
const initRoseChart = () => {
  if (!roseChartRef.value) return
  roseChart = echarts.init(roseChartRef.value)
  chartInstances.push(roseChart)

  roseChart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151', fontSize: 12 }
    },
    legend: {
      bottom: 0,
      textStyle: { color: '#6b7280', fontSize: 11 },
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 12
    },
    series: [{
      type: 'pie',
      radius: ['20%', '70%'],
      center: ['50%', '45%'],
      roseType: 'area',
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: {
        color: '#6b7280',
        fontSize: 11
      },
      data: [
        { value: 40, name: '直接访问', itemStyle: { color: '#3b82f6' } },
        { value: 38, name: '搜索引擎', itemStyle: { color: '#10b981' } },
        { value: 32, name: '邮件营销', itemStyle: { color: '#f59e0b' } },
        { value: 30, name: '联盟广告', itemStyle: { color: '#ef4444' } },
        { value: 26, name: '社交媒体', itemStyle: { color: '#8b5cf6' } },
        { value: 22, name: '视频平台', itemStyle: { color: '#f97316' } }
      ]
    }]
  })
}

// 仪表盘 - 实时数据监控
const initGaugeChart = () => {
  if (!gaugeChartRef.value) return
  gaugeChart = echarts.init(gaugeChartRef.value)
  chartInstances.push(gaugeChart)

  const setGaugeOption = (value1: number, value2: number) => {
    gaugeChart!.setOption({
      series: [
        {
          type: 'gauge',
          center: ['30%', '55%'],
          radius: '75%',
          startAngle: 220,
          endAngle: -40,
          min: 0,
          max: 100,
          splitNumber: 10,
          itemStyle: { color: '#3b82f6' },
          progress: { show: true, width: 14, roundCap: true },
          pointer: { show: false },
          axisLine: { lineStyle: { width: 14, color: [[1, '#e5e7eb']] } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: { offsetCenter: [0, '70%'], color: '#6b7280', fontSize: 13 },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, '30%'],
            fontSize: 28,
            fontWeight: 700,
            color: '#3b82f6',
            formatter: '{value}%'
          },
          data: [{ value: value1, name: '系统负载' }]
        },
        {
          type: 'gauge',
          center: ['70%', '55%'],
          radius: '75%',
          startAngle: 220,
          endAngle: -40,
          min: 0,
          max: 1000,
          splitNumber: 10,
          itemStyle: { color: '#10b981' },
          progress: { show: true, width: 14, roundCap: true },
          pointer: { show: false },
          axisLine: { lineStyle: { width: 14, color: [[1, '#e5e7eb']] } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          title: { offsetCenter: [0, '70%'], color: '#6b7280', fontSize: 13 },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, '30%'],
            fontSize: 28,
            fontWeight: 700,
            color: '#10b981',
            formatter: '{value}'
          },
          data: [{ value: value2, name: 'QPS' }]
        }
      ]
    })
  }

  setGaugeOption(72, 586)

  // 模拟实时数据更新
  const timer = setInterval(() => {
    const load = Math.round(60 + Math.random() * 30)
    const qps = Math.round(400 + Math.random() * 400)
    if (gaugeChart) setGaugeOption(load, qps)
  }, 3000)

  // 存储 timer 以便清理
  ;(window as any).__gaugeTimer = timer
}

// 地图散点图 - 全国设备分布
const initMapChart = async () => {
  if (!mapChartRef.value) return
  mapChart = echarts.init(mapChartRef.value)
  chartInstances.push(mapChart)

  try {
    // 动态加载中国地图 GeoJSON
    const response = await fetch(CHINA_MAP_URL)
    const geoJson = await response.json()
    echarts.registerMap('china', geoJson)
  } catch (e) {
    console.warn('地图数据加载失败，使用备用方案', e)
    // 如果在线加载失败，使用简单矩形作为后备
    return
  }

  // 普通散点数据
  const normalData = mapScatterData.filter(item => !topCities.includes(item.name))
  // 重点城市散点数据（涟漪效果）
  const effectData = mapScatterData.filter(item => topCities.includes(item.name))

  mapChart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#fff',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151', fontSize: 12 },
      formatter: (params: any) => {
        if (params.seriesType === 'effectScatter' || params.seriesType === 'scatter') {
          return `<div style="font-weight:600;margin-bottom:4px">${params.name}</div>
                  <div style="color:#6b7280">设备数量：<span style="color:#3b82f6;font-weight:600">${params.value[2]}</span></div>`
        }
        return params.name
      }
    },
    geo: {
      map: 'china',
      roam: true,
      zoom: 1.2,
      center: [104.5, 36],
      scaleLimit: { min: 0.8, max: 5 },
      label: {
        show: false
      },
      emphasis: {
        label: { show: true, color: '#1e293b', fontSize: 12 },
        itemStyle: { areaColor: '#dbeafe', borderColor: '#3b82f6', borderWidth: 1.5 }
      },
      itemStyle: {
        areaColor: '#f0f9ff',
        borderColor: '#93c5fd',
        borderWidth: 0.8
      },
      select: {
        itemStyle: { areaColor: '#bfdbfe' }
      }
    },
    visualMap: {
      min: 0,
      max: 4500,
      left: 16,
      bottom: 16,
      text: ['高', '低'],
      textStyle: { color: '#6b7280', fontSize: 11 },
      inRange: {
        color: ['#bfdbfe', '#60a5fa', '#2563eb']
      },
      calculable: true,
      itemWidth: 12,
      itemHeight: 100,
      show: true
    },
    series: [
      {
        name: '设备分布',
        type: 'scatter',
        coordinateSystem: 'geo',
        data: normalData,
        symbolSize: (val: number[]) => Math.max(6, val[2] / 500),
        itemStyle: {
          color: '#3b82f6',
          shadowBlur: 4,
          shadowColor: 'rgba(59,130,246,0.3)'
        },
        emphasis: {
          itemStyle: { borderColor: '#1d4ed8', borderWidth: 2 }
        }
      },
      {
        name: '重点城市',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: effectData,
        symbolSize: (val: number[]) => Math.max(10, val[2] / 350),
        showEffectOn: 'render',
        rippleEffect: {
          brushType: 'stroke',
          scale: 3.5,
          period: 4
        },
        itemStyle: {
          color: '#ef4444',
          shadowBlur: 10,
          shadowColor: 'rgba(239,68,68,0.4)'
        },
        emphasis: {
          itemStyle: { borderColor: '#dc2626', borderWidth: 2 }
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          color: '#374151',
          fontSize: 11,
          fontWeight: 500
        },
        zlevel: 1
      }
    ]
  })
}

// ============ 生命周期 ============
onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange)

  nextTick(() => {
    initLineChart()
    initPieChart()
    initBarChart()
    initRadarChart()
    initRoseChart()
    initGaugeChart()
    initMapChart()
  })

  window.addEventListener('resize', resizeAllCharts)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('resize', resizeAllCharts)

  clearInterval((window as any).__gaugeTimer)

  chartInstances.forEach(chart => chart?.dispose())
})
</script>

<style scoped>
@reference "tailwindcss";

.data-screen {
  background: #f8fafc;
  border-radius: 8px;
  color: #1e293b;
  position: relative;
}

.data-screen.is-fullscreen {
  border-radius: 0;
  padding: 24px 32px;
  background: #f1f5f9;
}

/* ============ 统计指标 ============ */
.stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-box {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  transition: all 0.2s ease;
}

.stat-box:hover {
  border-color: #cbd5e1;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  margin-top: 2px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.stat-trend.up {
  color: #059669;
  background: rgba(16,185,129,0.1);
}

.stat-trend.down {
  color: #dc2626;
  background: rgba(239,68,68,0.1);
}

/* ============ 图表区域 ============ */
.chart-row {
  display: grid;
  gap: 16px;
  margin-top: 16px;
}

/* 核心数据区：左 | 中间地图 | 右 */
.main-row {
  grid-template-columns: 280px 1fr 280px;
  height: 580px;
}

.chart-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

.chart-side .chart-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.chart-side .chart-box .chart-container {
  flex: 1;
  min-height: 0;
}

/* 地图盒子 */
.map-box {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.map-box .chart-container {
  flex: 1;
  min-height: 0;
}

/* 底部三列 */
.bottom-row {
  grid-template-columns: 1fr 1fr 1fr;
}

.chart-box {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px 18px;
  transition: all 0.2s ease;
  overflow: hidden;
}

.chart-box:hover {
  border-color: #cbd5e1;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  letter-spacing: 0.02em;
}

.chart-actions {
  display: flex;
  gap: 4px;
}

.chart-tab {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 4px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s ease;
}

.chart-tab:hover {
  color: #334155;
  background: #f1f5f9;
}

.chart-tab.active {
  background: rgba(59,130,246,0.1);
  color: #3b82f6;
}

.chart-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  letter-spacing: 0.05em;
}

.chart-badge.live {
  color: #dc2626;
  background: rgba(239,68,68,0.1);
  animation: pulse-badge 2s ease-in-out infinite;
}

@keyframes pulse-badge {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 图表容器 */
.chart-container {
  width: 100%;
  height: 260px;
}

/* 侧边栏图表 - 由 main-row height + flex:1 自动分配 */
.chart-container.chart-sm {
  height: 100%;
}

/* 地图 - 由 main-row height + flex:1 自动分配 */
.chart-container.chart-map {
  height: 100%;
}

.chart-container.chart-xs {
  height: 280px;
}

/* ============ 系统状态 ============ */
.system-status {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 280px;
  overflow-y: auto;
  padding-right: 4px;
}

.status-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.status-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-label {
  font-size: 13px;
  color: #64748b;
}

.status-value {
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.status-bar {
  height: 6px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}

.status-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.6s ease;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 4px;
}

.status-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
}

.status-card-value {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.status-card-label {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}
</style>

