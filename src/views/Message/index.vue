<template>
  <div class="message-page">
    <!-- 顶部状态栏 -->
    <div class="top-bar">
      <div class="connection-panel">
        <div class="conn-info">
          <div class="conn-status" :class="connectionState">
            <span class="status-dot" />
            <span class="status-text">{{ stateLabel }}</span>
          </div>
          <span class="conn-meta" v-if="socketState === 'connected'">
            队列: {{ queueSize }} | 延迟: {{ latency }}ms | 活跃: {{ lastActiveAgo }}
          </span>
          <span class="conn-meta" v-else-if="socketState === 'reconnecting'">
            重连中... 第 {{ reconnectAttempt }} 次
          </span>
        </div>
        <div class="conn-actions">
          <el-button
            v-if="socketState !== 'connected'"
            type="primary"
            :loading="socketState === 'connecting'"
            @click="handleConnect"
          >
            {{ socketState === 'connecting' ? '连接中' : '启动连接' }}
          </el-button>
          <el-button v-else type="danger" plain @click="handleDisconnect">断开</el-button>
          <el-switch v-model="autoReconnect" active-text="自动重连" inactive-text="" style="margin-left: 8px" />
        </div>
      </div>
      <!-- 统计指标 -->
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-num online">{{ deviceStats.online }}</div>
          <div class="stat-label">在线设备</div>
        </div>
        <div class="stat-card">
          <div class="stat-num warning">{{ deviceStats.warning }}</div>
          <div class="stat-label">告警设备</div>
        </div>
        <div class="stat-card">
          <div class="stat-num fault">{{ deviceStats.fault }}</div>
          <div class="stat-label">故障设备</div>
        </div>
        <div class="stat-card">
          <div class="stat-num offline">{{ deviceStats.offline }}</div>
          <div class="stat-label">离线设备</div>
        </div>
      </div>
    </div>

    <!-- 主体三栏 -->
    <div class="main-content">
      <!-- 左栏：设备状态表 -->
      <div class="panel device-panel">
        <div class="panel-header">
          <h3 class="panel-title">设备状态</h3>
          <el-tag size="small" type="info">{{ devices.length }} 台</el-tag>
        </div>
        <el-table :data="devices" size="small" stripe :row-class-name="deviceRowClass" @row-click="handleDeviceClick">
          <el-table-column prop="id" label="编号" width="90" />
          <el-table-column prop="name" label="设备名称" min-width="140" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row.status)" size="small" effect="dark">{{ statusLabel(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="area" label="区域" min-width="110" show-overflow-tooltip />
        </el-table>
      </div>

      <!-- 中栏：实时消息流 -->
      <div class="panel message-panel">
        <div class="panel-header">
          <h3 class="panel-title">实时消息</h3>
          <div class="panel-actions">
            <el-select v-model="msgFilter" size="small" style="width: 120px" placeholder="消息过滤">
              <el-option label="全部" value="all" />
              <el-option label="告警" value="alarm" />
              <el-option label="状态变更" value="status" />
              <el-option label="数据" value="data" />
              <el-option label="系统" value="system" />
            </el-select>
            <el-button size="small" text @click="handleClearMessages">清空</el-button>
          </div>
        </div>
        <div class="message-stream" ref="messageListRef">
          <div
            v-for="msg in filteredMessages"
            :key="msg.id"
            class="msg-item"
            :class="msg.category"
          >
            <div class="msg-head">
              <span class="msg-tag" :class="msg.category">{{ msg.tagLabel }}</span>
              <span class="msg-time">{{ msg.time }}</span>
            </div>
            <div class="msg-body">{{ msg.content }}</div>
            <div class="msg-detail" v-if="msg.detail">
              <span v-for="(v, k) in msg.detail" :key="k" class="detail-item">
                <span class="detail-key">{{ k }}:</span> {{ v }}
              </span>
            </div>
          </div>
          <div v-if="!filteredMessages.length" class="empty-state">
            <el-empty :image-size="80" description="暂无消息，请启动连接" />
          </div>
        </div>
      </div>

      <!-- 右栏：告警列表 + 发送 -->
      <div class="panel right-panel">
        <!-- 告警列表 -->
        <div class="alarm-section">
          <div class="panel-header">
            <h3 class="panel-title">
              实时告警
              <el-badge v-if="unreadAlarms" :value="unreadAlarms" :max="99" class="alarm-badge" />
            </h3>
            <el-button size="small" text @click="handleAckAll">全部已读</el-button>
          </div>
          <div class="alarm-list">
            <div
              v-for="alarm in alarmList"
              :key="alarm.id"
              class="alarm-item"
              :class="[alarm.level, { unread: !alarm.acknowledged }]"
              @click="handleAckAlarm(alarm)"
            >
              <div class="alarm-level" :class="alarm.level">
                {{ alarm.level === 'critical' ? '严重' : alarm.level === 'warning' ? '警告' : '信息' }}
              </div>
              <div class="alarm-content">
                <div class="alarm-msg">{{ alarm.message }}</div>
                <div class="alarm-meta">
                  {{ alarm.deviceName }} · {{ alarm.area }} · {{ formatTime(alarm.timestamp) }}
                </div>
              </div>
            </div>
            <div v-if="!alarmList.length" class="empty-state-sm">
              <span>暂无告警</span>
            </div>
          </div>
        </div>

        <!-- 发送消息 -->
        <div class="send-section">
          <div class="panel-header">
            <h3 class="panel-title">发送指令</h3>
          </div>
          <el-form label-position="top" size="small">
            <el-form-item label="消息类型">
              <el-select v-model="sendForm.type" style="width: 100%">
                <el-option label="文本消息" value="text" />
                <el-option label="JSON 指令" value="json" />
                <el-option label="心跳检测" value="heartbeat" />
                <el-option label="查询设备" value="query" />
              </el-select>
            </el-form-item>
            <el-form-item v-if="sendForm.type !== 'heartbeat' && sendForm.type !== 'query'" label="消息内容">
              <el-input
                v-model="sendForm.content"
                type="textarea"
                :rows="3"
                :placeholder="sendPlaceholder"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :disabled="socketState !== 'connected'" @click="handleSend" style="width: 100%">
                发送
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import SocketClient, { SocketState } from '@/utils/socket'
import { createMockWsFactory } from '@/utils/mock-ws'

// ============ 连接管理 ============
const socketState = ref<string>('idle')
const reconnectAttempt = ref(0)
const queueSize = ref(0)
const latency = ref(0)
const lastActiveTime = ref(0)
const autoReconnect = ref(true)

let socketClient: SocketClient | null = null
let latencyTimer: ReturnType<typeof setInterval> | null = null
let activeTimer: ReturnType<typeof setInterval> | null = null

const stateLabel = computed(() => {
  const map: Record<string, string> = {
    idle: '未连接',
    connecting: '连接中...',
    connected: '已连接',
    reconnecting: '重连中...',
    disconnected: '已断开'
  }
  return map[socketState.value] || '未知'
})

const connectionState = computed(() => socketState.value)

const lastActiveAgo = computed(() => {
  if (!lastActiveTime.value) return '-'
  const diff = Math.round((Date.now() - lastActiveTime.value) / 1000)
  if (diff < 5) return '刚刚'
  if (diff < 60) return diff + '秒前'
  return Math.floor(diff / 60) + '分钟前'
})

const handleConnect = () => {
  if (socketState.value === 'connected' || socketState.value === 'connecting') return

  socketClient = new SocketClient({
    url: 'ws://mock-device-hub/ws',
    heartbeatInterval: 15000,
    heartbeatTimeout: 10000,
    reconnectBaseInterval: 2000,
    maxReconnectCount: 10,
    autoReconnect: autoReconnect.value,
    wsFactory: createMockWsFactory()
  })

  socketClient.on('stateChange', ({ to }: { to: SocketState }) => {
    socketState.value = to
    if (to === SocketState.CONNECTED) {
      startLatencyMonitor()
    } else {
      stopLatencyMonitor()
    }
  })

  socketClient.on('message', (data: any) => {
    lastActiveTime.value = Date.now()
    processMessage(data)
  })

  socketClient.on('reconnect', ({ attempt, delay }: { attempt: number; delay: number }) => {
    reconnectAttempt.value = attempt
    addSystemMessage(`正在重连... 第 ${attempt} 次，${(delay / 1000).toFixed(1)}s 后尝试`)
  })

  socketClient.on('heartbeatTimeout', () => {
    addSystemMessage('心跳超时，连接可能不稳定')
  })

  socketClient.connect()
}

const handleDisconnect = () => {
  socketClient?.close()
  socketClient = null
  socketState.value = 'disconnected'
  stopLatencyMonitor()
  addSystemMessage('已手动断开连接')
}

// ============ 延迟监控 ============
const startLatencyMonitor = () => {
  stopLatencyMonitor()
  latencyTimer = setInterval(() => {
    if (socketClient?.isConnected) {
      const active = socketClient.lastActiveTime
      if (active) {
        latency.value = Math.round(Date.now() - active)
      }
    }
    queueSize.value = socketClient?.queueSize ?? 0
  }, 2000)

  activeTimer = setInterval(() => {
    // 触发 computed 更新
    lastActiveTime.value = socketClient?.lastActiveTime ?? 0
  }, 5000)
}

const stopLatencyMonitor = () => {
  if (latencyTimer) { clearInterval(latencyTimer); latencyTimer = null }
  if (activeTimer) { clearInterval(activeTimer); activeTimer = null }
}

// ============ 设备状态 ============
interface Device {
  id: string
  name: string
  area: string
  status: 'online' | 'offline' | 'warning' | 'fault'
}

const devices = ref<Device[]>([])

const deviceStats = computed(() => {
  const stats = { online: 0, offline: 0, warning: 0, fault: 0 }
  devices.value.forEach(d => { stats[d.status]++ })
  return stats
})

const statusTagType = (status: string) => {
  const map: Record<string, string> = { online: 'success', offline: 'info', warning: 'warning', fault: 'danger' }
  return map[status] || 'info'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = { online: '在线', offline: '离线', warning: '告警', fault: '故障' }
  return map[status] || status
}

const deviceRowClass = ({ row }: { row: Device }) => {
  return `row-${row.status}`
}

const handleDeviceClick = (row: Device) => {
  if (socketClient?.isConnected) {
    socketClient.send({ type: 'get_devices' })
  }
}

const updateDevices = (data: any) => {
  if (data.devices) {
    devices.value = data.devices
  } else if (data.changed) {
    const idx = devices.value.findIndex(d => d.id === data.deviceId)
    if (idx !== -1) {
      devices.value[idx].status = data.newStatus
      devices.value = [...devices.value] // trigger reactivity
    }
  }
}

// ============ 消息流 ============
interface StreamMessage {
  id: string
  category: 'alarm' | 'status' | 'data' | 'system'
  tagLabel: string
  content: string
  detail?: Record<string, any>
  time: string
  raw: any
}

const messageList = ref<StreamMessage[]>([])
const messageListRef = ref<HTMLElement>()
const msgFilter = ref('all')
const MAX_MESSAGES = 200

const filteredMessages = computed(() => {
  if (msgFilter.value === 'all') return messageList.value
  return messageList.value.filter(m => m.category === msgFilter.value)
})

const addStreamMessage = (msg: StreamMessage) => {
  messageList.value.push(msg)
  if (messageList.value.length > MAX_MESSAGES) {
    messageList.value = messageList.value.slice(-MAX_MESSAGES)
  }
  scrollToBottom()
}

const addSystemMessage = (text: string) => {
  addStreamMessage({
    id: 'sys-' + Date.now(),
    category: 'system',
    tagLabel: '系统',
    content: text,
    time: formatTime(Date.now()),
    raw: null
  })
}

const processMessage = (data: any) => {
  if (!data || !data.type) return

  switch (data.type) {
    case 'device_status':
      updateDevices(data.data)
      if (data.data.changed) {
        addStreamMessage({
          id: 'sts-' + data.timestamp,
          category: 'status',
          tagLabel: '状态',
          content: `${data.data.deviceName}: ${statusLabel(data.data.oldStatus)} → ${statusLabel(data.data.newStatus)}`,
          detail: { 设备: data.data.deviceId, 区域: data.data.area },
          time: formatTime(data.timestamp),
          raw: data
        })
      }
      break

    case 'device_alarm':
      handleAlarm(data.data)
      addStreamMessage({
        id: data.data.id,
        category: 'alarm',
        tagLabel: data.data.level === 'critical' ? '严重' : data.data.level === 'warning' ? '警告' : '信息',
        content: data.data.message,
        detail: { 设备: data.data.deviceId, 区域: data.data.area },
        time: formatTime(data.timestamp),
        raw: data
      })
      break

    case 'device_data':
      addStreamMessage({
        id: 'dat-' + data.timestamp,
        category: 'data',
        tagLabel: '数据',
        content: `${data.data.deviceName} 遥测数据`,
        detail: data.data.metrics,
        time: formatTime(data.timestamp),
        raw: data
      })
      break

    case 'system':
      addStreamMessage({
        id: 'sys-' + data.timestamp,
        category: 'system',
        tagLabel: '系统',
        content: data.data.message,
        time: formatTime(data.timestamp),
        raw: data
      })
      break
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight
    }
  })
}

const handleClearMessages = () => {
  messageList.value = []
}

// ============ 告警管理 ============
interface AlarmItem {
  id: string
  deviceId: string
  deviceName: string
  area: string
  level: 'info' | 'warning' | 'critical'
  message: string
  acknowledged: boolean
  timestamp: number
}

const alarmList = ref<AlarmItem[]>([])
const unreadAlarms = computed(() => alarmList.value.filter(a => !a.acknowledged).length)

const handleAlarm = (data: any) => {
  alarmList.value.unshift({
    id: data.id,
    deviceId: data.deviceId,
    deviceName: data.deviceName,
    area: data.area,
    level: data.level,
    message: data.message,
    acknowledged: false,
    timestamp: data.timestamp || Date.now()
  })

  // 限制列表长度
  if (alarmList.value.length > 50) {
    alarmList.value = alarmList.value.slice(0, 50)
  }

  // 弹窗通知
  if (data.level === 'critical') {
    ElNotification({
      title: '严重告警',
      message: data.message,
      type: 'error',
      duration: 0,
      position: 'top-right'
    })
  } else if (data.level === 'warning') {
    ElNotification({
      title: '警告',
      message: data.message,
      type: 'warning',
      duration: 5000,
      position: 'top-right'
    })
  }
}

const handleAckAlarm = (alarm: AlarmItem) => {
  alarm.acknowledged = true
}

const handleAckAll = () => {
  alarmList.value.forEach(a => { a.acknowledged = true })
}

// ============ 发送消息 ============
const sendForm = reactive({
  type: 'text',
  content: ''
})

const sendPlaceholder = computed(() => {
  if (sendForm.type === 'json') return '{"type":"subscribe","data":{"topic":"all"}}'
  return '请输入消息内容'
})

const handleSend = () => {
  if (!socketClient?.isConnected) {
    ElMessage.warning('请先建立连接')
    return
  }

  if (sendForm.type === 'heartbeat') {
    socketClient.send('ping')
    addSystemMessage('手动发送心跳 ping')
    return
  }

  if (sendForm.type === 'query') {
    socketClient.send({ type: 'get_devices' })
    addSystemMessage('查询设备列表')
    return
  }

  if (!sendForm.content.trim()) {
    ElMessage.warning('请输入消息内容')
    return
  }

  if (sendForm.type === 'json') {
    try {
      JSON.parse(sendForm.content)
    } catch {
      ElMessage.error('JSON 格式不正确')
      return
    }
  }

  const sent = socketClient.send(sendForm.content)
  addSystemMessage(sent ? '指令已发送' : '指令已入队列（连接未就绪）')
  sendForm.content = ''
}

// ============ 工具函数 ============
const formatTime = (ts: number) => {
  const d = new Date(ts)
  return d.toLocaleTimeString('zh-CN', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0')
}

// ============ 生命周期 ============
onMounted(() => {
  // 自动连接
  handleConnect()
})

onBeforeUnmount(() => {
  handleDisconnect()
})
</script>

<style scoped>
@reference "tailwindcss";

.message-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: calc(100vh - 120px);
}

/* ============ 顶部状态栏 ============ */
.top-bar {
  display: flex;
  gap: 16px;
  align-items: stretch;
}

.connection-panel {
  flex: 1;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.conn-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.conn-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 15px;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #94a3b8;
}

.conn-status.connected .status-dot { background: #10b981; box-shadow: 0 0 6px rgba(16,185,129,0.5); }
.conn-status.reconnecting .status-dot { background: #f59e0b; animation: blink 1s infinite; }
.conn-status.disconnected .status-dot { background: #ef4444; }
.conn-status.connecting .status-dot { background: #3b82f6; animation: blink 0.6s infinite; }

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.conn-status.connected { color: #059669; }
.conn-status.reconnecting { color: #d97706; }
.conn-status.disconnected { color: #dc2626; }
.conn-status.connecting { color: #2563eb; }

.conn-meta {
  font-size: 12px;
  color: #64748b;
}

.conn-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-cards {
  display: flex;
  gap: 12px;
}

.stat-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 14px 20px;
  text-align: center;
  min-width: 90px;
}

.stat-num {
  font-size: 24px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.stat-num.online { color: #10b981; }
.stat-num.warning { color: #f59e0b; }
.stat-num.fault { color: #ef4444; }
.stat-num.offline { color: #94a3b8; }

.stat-label {
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

/* ============ 主体三栏 ============ */
.main-content {
  flex: 1;
  display: grid;
  grid-template-columns: 320px 1fr 300px;
  gap: 16px;
  min-height: 0;
}

.panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 6px;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.alarm-badge :deep(.el-badge__content) {
  top: -4px;
}

/* ============ 设备表 ============ */
.device-panel {
  overflow: hidden;
}

.device-panel :deep(.el-table) {
  flex: 1;
}

.device-panel :deep(.el-table__body-wrapper) {
  overflow-y: auto;
}

.device-panel :deep(.row-online) { background: rgba(16,185,129,0.03); }
.device-panel :deep(.row-warning) { background: rgba(245,158,11,0.05); }
.device-panel :deep(.row-fault) { background: rgba(239,68,68,0.05); }
.device-panel :deep(.row-offline) { background: rgba(148,163,184,0.03); }

/* ============ 消息流 ============ */
.message-panel {
  min-height: 0;
}

.message-stream {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.msg-item {
  padding: 10px 14px;
  border-radius: 8px;
  border-left: 3px solid transparent;
  background: #f8fafc;
  transition: background 0.15s;
}

.msg-item:hover { background: #f1f5f9; }

.msg-item.alarm { border-left-color: #ef4444; background: rgba(239,68,68,0.04); }
.msg-item.alarm:hover { background: rgba(239,68,68,0.08); }
.msg-item.status { border-left-color: #3b82f6; }
.msg-item.data { border-left-color: #10b981; }
.msg-item.system { border-left-color: #94a3b8; background: rgba(148,163,184,0.04); }

.msg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.msg-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 8px;
  border-radius: 3px;
  text-transform: uppercase;
}

.msg-tag.alarm { color: #dc2626; background: rgba(239,68,68,0.1); }
.msg-tag.status { color: #2563eb; background: rgba(59,130,246,0.1); }
.msg-tag.data { color: #059669; background: rgba(16,185,129,0.1); }
.msg-tag.system { color: #64748b; background: rgba(148,163,184,0.1); }

.msg-time {
  font-size: 11px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.msg-body {
  font-size: 13px;
  color: #334155;
  line-height: 1.5;
}

.msg-detail {
  margin-top: 6px;
  padding: 6px 10px;
  background: rgba(0,0,0,0.02);
  border-radius: 4px;
  font-size: 12px;
  color: #64748b;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
}

.detail-item { white-space: nowrap; }
.detail-key { color: #94a3b8; }

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ============ 右栏 ============ */
.right-panel {
  gap: 0;
}

.alarm-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-bottom: 1px solid #f1f5f9;
}

.alarm-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.alarm-item {
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  border-left: 3px solid transparent;
}

.alarm-item:hover { background: #f8fafc; }
.alarm-item.unread { background: #fffbeb; }
.alarm-item.critical { border-left-color: #ef4444; }
.alarm-item.warning { border-left-color: #f59e0b; }
.alarm-item.info { border-left-color: #3b82f6; }

.alarm-level {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  height: fit-content;
  white-space: nowrap;
}

.alarm-level.critical { color: #fff; background: #ef4444; }
.alarm-level.warning { color: #fff; background: #f59e0b; }
.alarm-level.info { color: #fff; background: #3b82f6; }

.alarm-content { flex: 1; min-width: 0; }

.alarm-msg {
  font-size: 13px;
  color: #1e293b;
  line-height: 1.4;
  word-break: break-all;
}

.alarm-meta {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 4px;
}

.empty-state-sm {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 13px;
  padding: 20px;
}

/* 发送区域 */
.send-section {
  flex-shrink: 0;
  padding: 14px 16px;
}

.send-section :deep(.el-form-item) {
  margin-bottom: 10px;
}

.send-section :deep(.el-form-item__label) {
  font-size: 13px;
  padding-bottom: 4px;
}
</style>
