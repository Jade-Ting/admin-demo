# Admin Demo — 工业级后台管理系统

基于 Vue 3 + TypeScript + Vite 构建的中后台管理系统模板，聚焦工业设备监控场景，集成实时通信、数据可视化、权限管理等核心能力。

## 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) | ^3.5 |
| 构建 | Vite | ^8.0 |
| 语言 | TypeScript | ~6.0 |
| UI | Element Plus | ^2.14 |
| 状态 | Pinia | ^3.0 |
| 路由 | Vue Router | ^4.5 |
| 图表 | ECharts | ^6.0 |
| 样式 | Tailwind CSS + SCSS | ^4.1 |
| 请求 | Axios | ^1.16 |

## 功能模块

### 🏠 首页仪表盘
- 统计卡片、趋势图表、快捷入口
- 渐变色卡片 + 图标动效

### 🔐 权限管理
- **用户管理** — 增删改查、状态切换、角色分配
- **角色管理** — 角色权限配置、菜单分配
- **菜单管理** — 动态菜单树、路由配置
- 基于角色的动态路由加载

### 📋 表单表格
- 复杂表单联动（搜索、新增、编辑）
- 高级表格（分页、排序、筛选、自定义列）
- ProTable / ProDialog 封装组件

### 🌳 树形结构
- BOM 树形结构展示
- ProTree 封装组件（搜索、拖拽、右键菜单）
- 树节点增删改操作

### 📊 数据大屏
- 三栏布局：左侧图表 + 中间地图 + 右侧图表
- 中国地图散点涟漪效果（设备分布）
- 访问趋势折线图、区域排名柱状图
- 设备分布饼图、多维能力雷达图
- 底部：流量来源玫瑰图、实时数据仪表盘、系统资源状态
- 全屏模式支持

### 💬 实时消息（WebSocket）
- **SocketClient 工具类** — 心跳检测（双向确认）、断线重连（指数退避）、消息队列（离线缓存）、事件订阅机制、连接状态管理、弱网超时检测
- **MockWebSocket** — 本地模拟工业设备推送，无需后端
- 三栏布局：设备状态表 | 实时消息流 | 告警列表 + 指令发送
- 12 台工业设备模拟（CNC机床、焊接机器人、AGV、注塑机等）
- 实时告警弹窗通知（严重/警告/信息三级）
- 设备状态自动刷新、消息分类过滤
- 连接监控（延迟、队列、活跃时间）

## 项目结构

```
src/
├── assets/
│   ├── data/china-map.ts        # 中国地图 GeoJSON
│   └── styles/                  # 全局样式（reset/variables/common）
├── components/
│   ├── ProDialog.vue            # 弹窗封装
│   ├── ProTable.vue             # 表格封装
│   └── ProTree.vue              # 树形封装
├── layout/
│   ├── index.vue                # 布局框架
│   └── components/
│       ├── HeaderBar.vue        # 顶部导航
│       └── Sidebar.vue          # 侧边菜单
├── router/index.ts              # 路由配置（静态 + 动态）
├── store/modules/
│   ├── permission.ts            # 权限状态
│   └── user.ts                  # 用户状态
├── utils/
│   ├── request.ts               # Axios 封装（拦截器/Token）
│   ├── socket.ts                # WebSocket 增强封装
│   └── mock-ws.ts               # 模拟 WebSocket 服务
├── views/
│   ├── Home/index.vue           # 首页
│   ├── Login/index.vue          # 登录
│   ├── System/                  # 权限管理（User/Role/Menu）
│   ├── FormTable/index.vue      # 表单表格
│   ├── TreePage/index.vue       # 树形结构
│   ├── DataScreen/index.vue     # 数据大屏
│   └── Message/index.vue        # 实时消息
└── main.ts
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## WebSocket 工具类说明

### SocketClient

```typescript
import SocketClient, { SocketState } from '@/utils/socket'

const client = new SocketClient({
  url: 'ws://localhost:8080/ws',
  heartbeatInterval: 15000,      // 心跳间隔
  heartbeatTimeout: 10000,       // 心跳超时
  reconnectBaseInterval: 2000,   // 重连基础间隔（指数退避）
  maxReconnectCount: 10,         // 最大重连次数
  autoReconnect: true,           // 自动重连
  wsFactory: customWsFactory     // 自定义 WebSocket 工厂（用于模拟）
})

// 事件订阅
client.on('stateChange', ({ from, to }) => { ... })
client.on('message', (data) => { ... })
client.on('reconnect', ({ attempt, delay }) => { ... })
client.on('heartbeatTimeout', () => { ... })

client.connect()
client.send({ type: 'subscribe', data: { topic: 'all' } })
client.close()
```

### 本地模拟

```typescript
import { createMockWsFactory } from '@/utils/mock-ws'

// 使用模拟工厂，无需真实 WebSocket 服务
const client = new SocketClient({
  url: 'ws://mock-device-hub/ws',
  wsFactory: createMockWsFactory()
})
```

## 浏览器支持

| Chrome | Firefox | Safari | Edge |
|--------|---------|--------|------|
| ✅ 最新 | ✅ 最新 | ✅ 最新 | ✅ 最新 |

## License

MIT
