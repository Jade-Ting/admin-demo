/**
 * WebSocket 增强封装
 * - 心跳检测（双向确认）
 * - 断线自动重连（指数退避）
 * - 消息队列（离线缓存 + 重发）
 * - 事件订阅机制
 * - 连接状态管理
 * - 弱网处理（超时检测）
 */

export enum SocketState {
  IDLE = 'idle',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  RECONNECTING = 'reconnecting',
  DISCONNECTED = 'disconnected'
}

export type SocketEventType = 'open' | 'close' | 'error' | 'message' | 'reconnect' | 'stateChange' | 'heartbeatTimeout'

interface SocketOptions {
  url: string
  /** 心跳间隔 ms，默认 15000 */
  heartbeatInterval?: number
  /** 心跳超时 ms，默认 10000（超时未收到 pong 触发重连） */
  heartbeatTimeout?: number
  /** 重连基础间隔 ms，默认 2000（实际使用指数退避） */
  reconnectBaseInterval?: number
  /** 最大重连次数，默认 10 */
  maxReconnectCount?: number
  /** 消息队列最大长度，默认 100 */
  maxQueueSize?: number
  /** 是否自动重连，默认 true */
  autoReconnect?: boolean
  /** 自定义 WebSocket 工厂函数，用于本地模拟 */
  wsFactory?: (url: string) => WebSocket
}

type EventCallback = (...args: any[]) => void

class SocketClient {
  private url: string
  private heartbeatInterval: number
  private heartbeatTimeout: number
  private reconnectBaseInterval: number
  private maxReconnectCount: number
  private maxQueueSize: number
  private autoReconnect: boolean
  private wsFactory?: (url: string) => WebSocket

  private ws: WebSocket | null = null
  private state: SocketState = SocketState.IDLE
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private heartbeatTimeoutTimer: ReturnType<typeof setTimeout> | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private reconnectCount = 0
  private isManualClose = false
  private messageQueue: string[] = []
  private eventListeners: Map<string, Set<EventCallback>> = new Map()
  private lastMessageTime = 0

  constructor(options: SocketOptions) {
    this.url = options.url
    this.heartbeatInterval = options.heartbeatInterval ?? 15000
    this.heartbeatTimeout = options.heartbeatTimeout ?? 10000
    this.reconnectBaseInterval = options.reconnectBaseInterval ?? 2000
    this.maxReconnectCount = options.maxReconnectCount ?? 10
    this.maxQueueSize = options.maxQueueSize ?? 100
    this.autoReconnect = options.autoReconnect ?? true
    this.wsFactory = options.wsFactory
  }

  /** 建立连接 */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) return

    // 清理旧连接
    if (this.ws) {
      this.ws.onopen = null
      this.ws.onmessage = null
      this.ws.onclose = null
      this.ws.onerror = null
      if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
        this.ws.close()
      }
      this.ws = null
    }

    this.isManualClose = false
    this.setState(SocketState.CONNECTING)

    try {
      this.ws = this.wsFactory ? this.wsFactory(this.url) : new WebSocket(this.url)
    } catch (e) {
      console.error('[Socket] 创建连接失败:', e)
      this.setState(SocketState.DISCONNECTED)
      return
    }

    this.ws.onopen = () => {
      console.log('[Socket] 连接已建立')
      this.reconnectCount = 0
      this.setState(SocketState.CONNECTED)
      this.startHeartbeat()
      this.flushQueue()
      this.emit('open')
    }

    this.ws.onmessage = (event: MessageEvent) => {
      this.lastMessageTime = Date.now()
      const raw = event.data

      // 简单心跳响应
      if (raw === 'pong') {
        this.clearHeartbeatTimeout()
        this.resetHeartbeat()
        return
      }

      // 解析消息
      let data: any
      try {
        data = JSON.parse(raw)
      } catch {
        data = raw
      }

      // JSON 格式的心跳响应
      if (data && data.type === 'pong') {
        this.clearHeartbeatTimeout()
        this.resetHeartbeat()
        return
      }

      this.emit('message', data)
    }

    this.ws.onclose = (event) => {
      console.log(`[Socket] 连接关闭 code=${event.code} reason=${event.reason}`)
      this.stopHeartbeat()
      this.clearHeartbeatTimeout()

      if (!this.isManualClose) {
        this.setState(SocketState.RECONNECTING)
        this.emit('close', { code: event.code, reason: event.reason, wasClean: event.wasClean })
        if (this.autoReconnect) {
          this.tryReconnect()
        }
      } else {
        this.setState(SocketState.DISCONNECTED)
        this.emit('close', { code: event.code, reason: event.reason, wasClean: event.wasClean })
      }
    }

    this.ws.onerror = (error) => {
      console.error('[Socket] 连接错误')
      this.emit('error', error)
    }
  }

  /** 发送消息（离线时入队列） */
  send(data: object | string): boolean {
    const message = typeof data === 'string' ? data : JSON.stringify(data)

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(message)
      return true
    }

    // 离线入队列
    if (this.messageQueue.length < this.maxQueueSize) {
      this.messageQueue.push(message)
      console.log(`[Socket] 消息入队列，当前队列长度: ${this.messageQueue.length}`)
    } else {
      console.warn('[Socket] 消息队列已满，丢弃最早的消息')
      this.messageQueue.shift()
      this.messageQueue.push(message)
    }
    return false
  }

  /** 手动关闭连接 */
  close(): void {
    this.isManualClose = true
    this.stopHeartbeat()
    this.clearHeartbeatTimeout()
    this.clearReconnect()
    this.ws?.close()
    this.ws = null
    this.setState(SocketState.DISCONNECTED)
  }

  /** 获取连接状态 */
  getState(): SocketState {
    return this.state
  }

  /** 是否已连接 */
  get isConnected(): boolean {
    return this.state === SocketState.CONNECTED
  }

  /** 获取重连次数 */
  get reconnectAttempt(): number {
    return this.reconnectCount
  }

  /** 获取队列消息数 */
  get queueSize(): number {
    return this.messageQueue.length
  }

  /** 获取最后消息时间 */
  get lastActiveTime(): number {
    return this.lastMessageTime
  }

  // ============ 事件系统 ============

  on(event: SocketEventType, callback: EventCallback): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set())
    }
    this.eventListeners.get(event)!.add(callback)
  }

  off(event: SocketEventType, callback: EventCallback): void {
    this.eventListeners.get(event)?.delete(callback)
  }

  private emit(event: string, ...args: any[]): void {
    this.eventListeners.get(event)?.forEach(cb => {
      try {
        cb(...args)
      } catch (e) {
        console.error(`[Socket] 事件回调错误 [${event}]:`, e)
      }
    })
  }

  // ============ 心跳机制 ============

  private startHeartbeat(): void {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send('ping')
        this.startHeartbeatTimeout()
      }
    }, this.heartbeatInterval)
  }

  private resetHeartbeat(): void {
    this.stopHeartbeat()
    this.startHeartbeat()
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /** 心跳超时检测 - 超时未收到 pong 则触发重连 */
  private startHeartbeatTimeout(): void {
    this.clearHeartbeatTimeout()
    this.heartbeatTimeoutTimer = setTimeout(() => {
      console.warn('[Socket] 心跳超时，准备重连')
      this.emit('heartbeatTimeout')
      this.ws?.close()
    }, this.heartbeatTimeout)
  }

  private clearHeartbeatTimeout(): void {
    if (this.heartbeatTimeoutTimer) {
      clearTimeout(this.heartbeatTimeoutTimer)
      this.heartbeatTimeoutTimer = null
    }
  }

  // ============ 重连机制（指数退避） ============

  private tryReconnect(): void {
    if (this.reconnectCount >= this.maxReconnectCount) {
      console.warn('[Socket] 已达最大重连次数，停止重连')
      this.setState(SocketState.DISCONNECTED)
      return
    }

    this.reconnectCount++
    // 指数退避: 2s, 4s, 8s, 16s, 32s, ... 最大 60s
    const delay = Math.min(
      this.reconnectBaseInterval * Math.pow(2, this.reconnectCount - 1),
      60000
    )

    console.log(`[Socket] ${delay}ms 后重连 (第 ${this.reconnectCount} 次)`)
    this.emit('reconnect', { attempt: this.reconnectCount, delay })

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, delay)
  }

  private clearReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.reconnectCount = 0
  }

  // ============ 消息队列 ============

  private flushQueue(): void {
    if (this.messageQueue.length === 0) return
    console.log(`[Socket] 发送队列消息，共 ${this.messageQueue.length} 条`)
    while (this.messageQueue.length > 0) {
      const msg = this.messageQueue.shift()!
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(msg)
      } else {
        this.messageQueue.unshift(msg)
        break
      }
    }
  }

  private setState(state: SocketState): void {
    if (this.state !== state) {
      const prev = this.state
      this.state = state
      this.emit('stateChange', { from: prev, to: state })
    }
  }
}

export default SocketClient
