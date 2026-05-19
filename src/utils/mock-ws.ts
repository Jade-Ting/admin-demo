/**
 * 模拟 WebSocket 服务器
 * 用于本地开发测试，模拟工业设备状态推送和实时告警
 */

export type DeviceStatus = 'online' | 'offline' | 'warning' | 'fault'
export type AlarmLevel = 'info' | 'warning' | 'critical'

export interface DeviceMessage {
  type: 'device_status' | 'device_alarm' | 'device_data' | 'system' | 'pong'
  timestamp: number
  data: any
}

// 设备列表
const DEVICES = [
  { id: 'DEV-001', name: 'CNC 数控机床 #1', area: 'A区-加工车间', status: 'online' as DeviceStatus },
  { id: 'DEV-002', name: 'CNC 数控机床 #2', area: 'A区-加工车间', status: 'online' as DeviceStatus },
  { id: 'DEV-003', name: '焊接机器人 #1', area: 'B区-焊接车间', status: 'online' as DeviceStatus },
  { id: 'DEV-004', name: '焊接机器人 #2', area: 'B区-焊接车间', status: 'warning' as DeviceStatus },
  { id: 'DEV-005', name: 'AGV 搬运车 #1', area: 'C区-仓储区', status: 'online' as DeviceStatus },
  { id: 'DEV-006', name: 'AGV 搬运车 #2', area: 'C区-仓储区', status: 'offline' as DeviceStatus },
  { id: 'DEV-007', name: '注塑机 #1', area: 'D区-注塑车间', status: 'online' as DeviceStatus },
  { id: 'DEV-008', name: '注塑机 #2', area: 'D区-注塑车间', status: 'fault' as DeviceStatus },
  { id: 'DEV-009', name: '空压机 #1', area: 'E区-动力站', status: 'online' as DeviceStatus },
  { id: 'DEV-010', name: '冷水机组 #1', area: 'E区-动力站', status: 'online' as DeviceStatus },
  { id: 'DEV-011', name: '传送带 #1', area: 'A区-加工车间', status: 'online' as DeviceStatus },
  { id: 'DEV-012', name: '传送带 #2', area: 'C区-仓储区', status: 'online' as DeviceStatus },
]

// 告警模板
const ALARM_TEMPLATES = [
  { level: 'critical' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 主轴温度超限！当前 87.3℃` },
  { level: 'critical' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 急停信号触发` },
  { level: 'critical' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 通讯中断，已离线` },
  { level: 'warning' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 振动值偏高 4.2mm/s` },
  { level: 'warning' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 液压油温偏高 68℃` },
  { level: 'warning' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 产量低于计划 15%` },
  { level: 'info' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 定期维护提醒（运行 2000h）` },
  { level: 'info' as AlarmLevel, template: (d: typeof DEVICES[0]) => `${d.name} 固件可升级 v3.2.1` },
]

const STATUS_LIST: DeviceStatus[] = ['online', 'offline', 'warning', 'fault']

class MockWebSocketServer {
  private client: WebSocket | null = null
  private timers: ReturnType<typeof setInterval>[] = []
  private deviceStates: Map<string, DeviceStatus> = new Map()

  constructor() {
    DEVICES.forEach(d => this.deviceStates.set(d.id, d.status))
  }

  /** 绑定到 WebSocket 实例 */
  bind(ws: WebSocket): void {
    this.client = ws
    this.startSimulation()
  }

  /** 解绑 */
  unbind(): void {
    this.client = null
    this.timers.forEach(t => clearInterval(t))
    this.timers = []
  }

  /** 处理客户端消息 */
  handleMessage(raw: string): void {
    if (raw === 'ping') {
      this.send({ type: 'pong', timestamp: Date.now(), data: null })
      return
    }

    try {
      const msg = JSON.parse(raw)
      // 处理客户端请求
      if (msg.type === 'subscribe') {
        this.send({ type: 'system', timestamp: Date.now(), data: { message: `已订阅: ${msg.data?.topic || 'all'}` } })
      } else if (msg.type === 'get_devices') {
        this.sendDeviceStatus()
      }
    } catch {
      // 忽略无法解析的消息
    }
  }

  /** 发送消息到客户端 - 通过 MessageEvent 触发 onmessage */
  private send(msg: DeviceMessage): void {
    if (this.client && (this.client as any)._readyState === WebSocket.OPEN) {
      const event = new MessageEvent('message', { data: JSON.stringify(msg) })
      ;(this.client as any).onmessage?.(event)
      this.client.dispatchEvent(event)
    }
  }

  /** 启动模拟 */
  private startSimulation(): void {
    // 发送欢迎消息
    setTimeout(() => {
      this.send({
        type: 'system',
        timestamp: Date.now(),
        data: { message: '已连接到设备监控中心，共 ' + DEVICES.length + ' 台设备' }
      })
      this.sendDeviceStatus()
    }, 300)

    // 定时推送设备状态变化（3~8秒）
    this.timers.push(setInterval(() => {
      this.pushRandomStatusChange()
    }, 3000 + Math.random() * 5000))

    // 定时推送告警（5~15秒）
    this.timers.push(setInterval(() => {
      this.pushRandomAlarm()
    }, 5000 + Math.random() * 10000))

    // 定时推送设备数据（2~4秒）
    this.timers.push(setInterval(() => {
      this.pushDeviceData()
    }, 2000 + Math.random() * 2000))
  }

  /** 推送设备状态 */
  private sendDeviceStatus(): void {
    const devices = DEVICES.map(d => ({
      ...d,
      status: this.deviceStates.get(d.id) || d.status
    }))
    this.send({
      type: 'device_status',
      timestamp: Date.now(),
      data: { devices, total: devices.length, online: devices.filter(d => d.status === 'online').length }
    })
  }

  /** 随机设备状态变化 */
  private pushRandomStatusChange(): void {
    const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
    const oldStatus = this.deviceStates.get(device.id) || device.status
    let newStatus: DeviceStatus

    // 加权随机：online 概率高
    const r = Math.random()
    if (r < 0.55) newStatus = 'online'
    else if (r < 0.75) newStatus = 'warning'
    else if (r < 0.9) newStatus = 'offline'
    else newStatus = 'fault'

    if (oldStatus === newStatus) return

    this.deviceStates.set(device.id, newStatus)
    this.send({
      type: 'device_status',
      timestamp: Date.now(),
      data: {
        deviceId: device.id,
        deviceName: device.name,
        area: device.area,
        oldStatus,
        newStatus,
        changed: true
      }
    })
  }

  /** 随机告警 */
  private pushRandomAlarm(): void {
    const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
    const alarm = ALARM_TEMPLATES[Math.floor(Math.random() * ALARM_TEMPLATES.length)]
    const alarmId = 'ALM-' + Date.now().toString(36).toUpperCase()

    this.send({
      type: 'device_alarm',
      timestamp: Date.now(),
      data: {
        id: alarmId,
        deviceId: device.id,
        deviceName: device.name,
        area: device.area,
        level: alarm.level,
        message: alarm.template(device),
        acknowledged: false
      }
    })
  }

  /** 推送设备遥测数据 */
  private pushDeviceData(): void {
    const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
    const status = this.deviceStates.get(device.id) || 'online'

    this.send({
      type: 'device_data',
      timestamp: Date.now(),
      data: {
        deviceId: device.id,
        deviceName: device.name,
        area: device.area,
        metrics: {
          temperature: +(20 + Math.random() * 70).toFixed(1),
          vibration: +(0.5 + Math.random() * 5).toFixed(2),
          pressure: +(0.4 + Math.random() * 0.8).toFixed(2),
          rpm: status === 'online' ? Math.round(800 + Math.random() * 2200) : 0,
          power: status === 'online' ? +(1.5 + Math.random() * 8).toFixed(1) : 0,
          efficiency: status === 'online' ? +(60 + Math.random() * 35).toFixed(1) : 0,
        }
      }
    })
  }
}

/**
 * 模拟 WebSocket 实例
 * 自包含模拟逻辑，不依赖外部 MockWebSocketServer
 * 直接通过 onmessage 回调推送消息
 */
export class MockWebSocket extends EventTarget implements WebSocket {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3

  readonly CONNECTING = 0
  readonly OPEN = 1
  readonly CLOSING = 2
  readonly CLOSED = 3

  url: string
  protocol = ''
  extensions = ''
  binaryType: BinaryType = 'blob'
  bufferedAmount = 0

  private _readyState: number = WebSocket.CONNECTING

  onopen: ((ev: Event) => any) | null = null
  onclose: ((ev: CloseEvent) => any) | null = null
  onerror: ((ev: Event) => any) | null = null
  onmessage: ((ev: MessageEvent) => any) | null = null

  private timers: ReturnType<typeof setInterval>[] = []
  private deviceStates: Map<string, DeviceStatus> = new Map()

  constructor(url: string) {
    super()
    this.url = url

    if (url === 'ws://mock-device-hub/ws') {
      DEVICES.forEach(d => this.deviceStates.set(d.id, d.status))
      // 模拟异步连接成功
      setTimeout(() => this._doOpen(), 80 + Math.random() * 150)
    } else {
      // 非模拟地址，连接失败
      setTimeout(() => this._doError(), 100)
    }
  }

  get readyState(): number {
    return this._readyState
  }

  send(data: string): void {
    if (this._readyState !== WebSocket.OPEN) return
    // 处理心跳
    if (data === 'ping') {
      this._pushMsg({ type: 'pong', timestamp: Date.now(), data: null })
      return
    }
    // 处理 JSON 指令
    try {
      const msg = JSON.parse(data)
      if (msg.type === 'get_devices') {
        this._sendDeviceStatus()
      } else if (msg.type === 'subscribe') {
        this._pushMsg({ type: 'system', timestamp: Date.now(), data: { message: '已订阅: ' + (msg.data?.topic || 'all') } })
      }
    } catch { /* ignore */ }
  }

  close(code: number = 1000, reason: string = ''): void {
    if (this._readyState === WebSocket.CLOSED || this._readyState === WebSocket.CLOSING) return
    this._readyState = WebSocket.CLOSING
    this._stopSimulation()
    this._readyState = WebSocket.CLOSED
    const event = new CloseEvent('close', { code, reason, wasClean: true })
    this.onclose?.(event)
    this.dispatchEvent(event)
  }

  // ============ 内部方法 ============

  private _doOpen(): void {
    this._readyState = WebSocket.OPEN
    // 先触发 open 事件
    const openEvent = new Event('open')
    this.onopen?.(openEvent)
    this.dispatchEvent(openEvent)
    // 然后启动模拟推送
    this._startSimulation()
  }

  private _doError(): void {
    this._readyState = WebSocket.CLOSED
    const errorEvent = new Event('error')
    this.onerror?.(errorEvent)
    this.dispatchEvent(errorEvent)
    const closeEvent = new CloseEvent('close', { code: 1006, reason: 'Connection refused' })
    this.onclose?.(closeEvent)
    this.dispatchEvent(closeEvent)
  }

  /** 推送消息到客户端 */
  private _pushMsg(msg: DeviceMessage): void {
    if (this._readyState !== WebSocket.OPEN) return
    const event = new MessageEvent('message', { data: JSON.stringify(msg) })
    this.onmessage?.(event)
    this.dispatchEvent(event)
  }

  /** 启动模拟推送 */
  private _startSimulation(): void {
    // 欢迎消息
    setTimeout(() => {
      this._pushMsg({ type: 'system', timestamp: Date.now(), data: { message: '已连接到设备监控中心，共 ' + DEVICES.length + ' 台设备' } })
      this._sendDeviceStatus()
    }, 200)

    // 设备状态变化 3~8s
    this.timers.push(setInterval(() => this._pushRandomStatusChange(), 3000 + Math.random() * 5000))
    // 告警 5~15s
    this.timers.push(setInterval(() => this._pushRandomAlarm(), 5000 + Math.random() * 10000))
    // 遥测数据 2~4s
    this.timers.push(setInterval(() => this._pushDeviceData(), 2000 + Math.random() * 2000))
  }

  private _stopSimulation(): void {
    this.timers.forEach(t => clearInterval(t))
    this.timers = []
  }

  /** 推送设备状态快照 */
  private _sendDeviceStatus(): void {
    const devices = DEVICES.map(d => ({ ...d, status: this.deviceStates.get(d.id) || d.status }))
    this._pushMsg({ type: 'device_status', timestamp: Date.now(), data: { devices, total: devices.length, online: devices.filter(d => d.status === 'online').length } })
  }

  /** 随机状态变更 */
  private _pushRandomStatusChange(): void {
    const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
    const oldStatus = this.deviceStates.get(device.id) || device.status
    const r = Math.random()
    const newStatus: DeviceStatus = r < 0.55 ? 'online' : r < 0.75 ? 'warning' : r < 0.9 ? 'offline' : 'fault'
    if (oldStatus === newStatus) return
    this.deviceStates.set(device.id, newStatus)
    this._pushMsg({ type: 'device_status', timestamp: Date.now(), data: { deviceId: device.id, deviceName: device.name, area: device.area, oldStatus, newStatus, changed: true } })
  }

  /** 随机告警 */
  private _pushRandomAlarm(): void {
    const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
    const alarm = ALARM_TEMPLATES[Math.floor(Math.random() * ALARM_TEMPLATES.length)]
    this._pushMsg({ type: 'device_alarm', timestamp: Date.now(), data: { id: 'ALM-' + Date.now().toString(36).toUpperCase(), deviceId: device.id, deviceName: device.name, area: device.area, level: alarm.level, message: alarm.template(device), acknowledged: false } })
  }

  /** 遥测数据 */
  private _pushDeviceData(): void {
    const device = DEVICES[Math.floor(Math.random() * DEVICES.length)]
    const status = this.deviceStates.get(device.id) || 'online'
    this._pushMsg({ type: 'device_data', timestamp: Date.now(), data: { deviceId: device.id, deviceName: device.name, area: device.area, metrics: { temperature: +(20 + Math.random() * 70).toFixed(1), vibration: +(0.5 + Math.random() * 5).toFixed(2), pressure: +(0.4 + Math.random() * 0.8).toFixed(2), rpm: status === 'online' ? Math.round(800 + Math.random() * 2200) : 0, power: status === 'online' ? +(1.5 + Math.random() * 8).toFixed(1) : 0, efficiency: status === 'online' ? +(60 + Math.random() * 35).toFixed(1) : 0 } } })
  }
}

/** 创建模拟 WebSocket 工厂函数，供 SocketClient 使用 */
export function createMockWsFactory(): (url: string) => WebSocket {
  return (url: string) => new MockWebSocket(url) as unknown as WebSocket
}

export { DEVICES, MockWebSocketServer }
export default MockWebSocketServer
