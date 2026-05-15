<template>
  <div class="message-page">
    <el-row :gutter="16">
      <!-- 左侧：连接控制 + 消息发送 -->
      <el-col :span="10">
        <div class="card mb-20">
          <h3 class="card-title">WebSocket 连接</h3>
          <el-form label-width="100px">
            <el-form-item label="服务地址">
              <el-input v-model="socketUrl" placeholder="ws://localhost:8080/ws" />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="handleConnect"
                :disabled="isConnected"
              >
                连接
              </el-button>
              <el-button
                type="danger"
                @click="handleDisconnect"
                :disabled="!isConnected"
              >
                断开
              </el-button>
            </el-form-item>
            <el-form-item label="连接状态">
              <el-tag :type="isConnected ? 'success' : 'info'">
                {{ statusText }}
              </el-tag>
            </el-form-item>
          </el-form>
        </div>

        <div class="card">
          <h3 class="card-title">发送消息</h3>
          <el-form label-width="100px">
            <el-form-item label="消息类型">
              <el-select v-model="sendForm.type" style="width: 100%">
                <el-option label="文本消息" value="text" />
                <el-option label="JSON 数据" value="json" />
                <el-option label="心跳" value="heartbeat" />
              </el-select>
            </el-form-item>
            <el-form-item label="消息内容" v-if="sendForm.type !== 'heartbeat'">
              <el-input
                v-model="sendForm.content"
                type="textarea"
                :rows="4"
                placeholder="请输入消息内容"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="handleSend"
                :disabled="!isConnected"
              >
                发送
              </el-button>
              <el-button @click="sendForm.content = ''">清空</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-col>

      <!-- 右侧：消息记录 -->
      <el-col :span="14">
        <div class="card message-list-card">
          <div class="flex-between mb-10">
            <h3 class="card-title" style="margin-bottom: 0">消息记录</h3>
            <el-button type="danger" link @click="handleClearMessages">清空记录</el-button>
          </div>
          <div class="message-list" ref="messageListRef">
            <div
              v-for="(msg, index) in messageList"
              :key="index"
              class="message-item"
              :class="msg.direction"
            >
              <div class="message-meta flex-between">
                <span class="message-type">
                  <el-tag size="small" :type="msg.direction === 'send' ? 'primary' : 'success'">
                    {{ msg.direction === 'send' ? '发送' : '接收' }}
                  </el-tag>
                </span>
                <span class="message-time">{{ msg.time }}</span>
              </div>
              <div class="message-content">{{ msg.content }}</div>
            </div>
            <el-empty v-if="!messageList.length" description="暂无消息记录" />
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import SocketClient from '@/utils/socket'

interface MessageItem {
  direction: 'send' | 'receive'
  type: string
  content: string
  time: string
}

const socketUrl = ref('ws://localhost:8080/ws')
const isConnected = ref(false)
const messageList = ref<MessageItem[]>([])
const messageListRef = ref<HTMLElement>()
let socketClient: SocketClient | null = null

const sendForm = reactive({
  type: 'text',
  content: ''
})

const statusText = computed(() => {
  return isConnected.value ? '已连接' : '未连接'
})

const getNowTime = () => {
  const now = new Date()
  return now.toLocaleTimeString('zh-CN', { hour12: false }) + '.' + String(now.getMilliseconds()).padStart(3, '0')
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight
    }
  })
}

const addMessage = (direction: 'send' | 'receive', content: string, type: string = 'text') => {
  messageList.value.push({
    direction,
    type,
    content,
    time: getNowTime()
  })
  scrollToBottom()
}

const handleConnect = () => {
  if (isConnected.value) return

  socketClient = new SocketClient({
    url: socketUrl.value,
    heartbeatInterval: 30000,
    reconnectInterval: 5000,
    maxReconnectCount: 5,
    onOpen: () => {
      isConnected.value = true
      addMessage('receive', '✅ WebSocket 连接已建立', 'system')
      ElMessage.success('连接成功')
    },
    onMessage: (data: any) => {
      const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2)
      addMessage('receive', content, 'text')
    },
    onClose: () => {
      isConnected.value = false
      addMessage('receive', '🔴 WebSocket 连接已关闭', 'system')
    },
    onError: () => {
      isConnected.value = false
      addMessage('receive', '❌ WebSocket 连接错误', 'system')
    }
  })

  socketClient.connect()
}

const handleDisconnect = () => {
  socketClient?.close()
  socketClient = null
  isConnected.value = false
}

const handleSend = () => {
  if (!socketClient || !isConnected.value) {
    ElMessage.warning('请先建立连接')
    return
  }

  if (sendForm.type === 'heartbeat') {
    socketClient.send('ping')
    addMessage('send', '💓 心跳包: ping', 'heartbeat')
    return
  }

  if (!sendForm.content.trim()) {
    ElMessage.warning('请输入消息内容')
    return
  }

  let sendData: string
  if (sendForm.type === 'json') {
    try {
      JSON.parse(sendForm.content)
      sendData = sendForm.content
    } catch {
      ElMessage.error('JSON 格式不正确')
      return
    }
  } else {
    sendData = sendForm.content
  }

  socketClient.send(sendData)
  addMessage('send', sendData, sendForm.type)
  sendForm.content = ''
}

const handleClearMessages = () => {
  messageList.value = []
}

onUnmounted(() => {
  handleDisconnect()
})
</script>

<style scoped>
.card-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #303133;
}
.message-list-card {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 140px);
}
.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 6px;
}
.message-item {
  margin-bottom: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  max-width: 85%;
}
.message-item.send {
  background: #ecf5ff;
  margin-left: auto;
  border-bottom-right-radius: 2px;
}
.message-item.receive {
  background: #f0f9eb;
  margin-right: auto;
  border-bottom-left-radius: 2px;
}
.message-meta {
  margin-bottom: 6px;
}
.message-time {
  font-size: 12px;
  color: #909399;
}
.message-content {
  font-size: 14px;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
