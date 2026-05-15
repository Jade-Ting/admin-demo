/**
 * WebSocket 封装（心跳检测 + 自动重连）
 */

interface SocketOptions {
  /** WebSocket 服务器地址 */
  url: string
  /** 心跳间隔（毫秒），默认 30000 */
  heartbeatInterval?: number
  /** 重连间隔（毫秒），默认 5000 */
  reconnectInterval?: number
  /** 最大重连次数，默认 5 */
  maxReconnectCount?: number
  /** 收到消息回调 */
  onMessage?: (data: any) => void
  /** 连接打开回调 */
  onOpen?: () => void
  /** 连接关闭回调 */
  onClose?: () => void
  /** 连接错误回调 */
  onError?: (error: Event) => void
}

class SocketClient {
  private url: string
  private heartbeatInterval: number
  private reconnectInterval: number
  private maxReconnectCount: number
  private onMessage?: (data: any) => void
  private onOpen?: () => void
  private onClose?: () => void
  private onError?: (error: Event) => void

  private ws: WebSocket | null = null
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private reconnectCount = 0
  private isManualClose = false

  constructor(options: SocketOptions) {
    this.url = options.url
    this.heartbeatInterval = options.heartbeatInterval ?? 30000
    this.reconnectInterval = options.reconnectInterval ?? 5000
    this.maxReconnectCount = options.maxReconnectCount ?? 5
    this.onMessage = options.onMessage
    this.onOpen = options.onOpen
    this.onClose = options.onClose
    this.onError = options.onError
  }

  /** 建立连接 */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) return

    this.isManualClose = false
    this.ws = new WebSocket(this.url)

    this.ws.onopen = () => {
      console.log('[WebSocket] 连接已建立')
      this.reconnectCount = 0
      this.startHeartbeat()
      this.onOpen?.()
    }

    this.ws.onmessage = (event: MessageEvent) => {
      const data = event.data
      // 收到心跳响应，重置心跳计时器
      if (data === 'pong' || data === '{"type":"pong"}') {
        this.resetHeartbeat()
        return
      }
      try {
        const parsed = JSON.parse(data)
        this.onMessage?.(parsed)
      } catch {
        this.onMessage?.(data)
      }
    }

    this.ws.onclose = () => {
      console.log('[WebSocket] 连接已关闭')
      this.stopHeartbeat()
      this.onClose?.()
      if (!this.isManualClose) {
        this.tryReconnect()
      }
    }

    this.ws.onerror = (error) => {
      console.error('[WebSocket] 连接错误', error)
      this.onError?.(error)
    }
  }

  /** 发送消息 */
  send(data: object | string): void {
    if (this.ws?.readyState !== WebSocket.OPEN) {
      console.warn('[WebSocket] 连接未就绪，无法发送消息')
      return
    }
    const message = typeof data === 'string' ? data : JSON.stringify(data)
    this.ws.send(message)
  }

  /** 手动关闭连接 */
  close(): void {
    this.isManualClose = true
    this.stopHeartbeat()
    this.clearReconnect()
    this.ws?.close()
    this.ws = null
  }

  /** 启动心跳 */
  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send('ping')
      }
    }, this.heartbeatInterval)
  }

  /** 重置心跳（收到 pong 时调用） */
  private resetHeartbeat(): void {
    this.stopHeartbeat()
    this.startHeartbeat()
  }

  /** 停止心跳 */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /** 尝试重连 */
  private tryReconnect(): void {
    if (this.reconnectCount >= this.maxReconnectCount) {
      console.warn('[WebSocket] 已达到最大重连次数，停止重连')
      return
    }
    this.reconnectCount++
    console.log(`[WebSocket] 正在重连... (第 ${this.reconnectCount} 次)`)
    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, this.reconnectInterval)
  }

  /** 清除重连定时器 */
  private clearReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.reconnectCount = 0
  }

  /** 获取当前连接状态 */
  get readyState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED
  }
}

export default SocketClient
