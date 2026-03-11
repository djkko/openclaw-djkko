# 🦞 OpenClaw Desktop - Windows 桌面版

基于 **Tauri 2.0 + React + Node.js** 打造的 OpenClaw 桌面客户端

## 📦 项目结构

```
djkkoClaw/
├── apps/
│   └── desktop/                    # 桌面应用
│       ├── src/                    # React 前端
│       │   ├── pages/
│       │   │   ├── WelcomePage.tsx       # 欢迎页面
│       │   │   ├── OnboardingPage.tsx    # 初始化向导
│       │   │   └── ChatPage.tsx          # 聊天主界面
│       │   ├── App.tsx                   # 主应用组件
│       │   └── main.tsx                  # 入口
│       ├── src-tauri/                    # Rust 后端
│       │   ├── src/main.rs               # Tauri Commands + 系统托盘
│       │   ├── Cargo.toml
│       │   └── tauri.conf.json
│       ├── src/node-backend/             # Node.js 适配层
│       │   ├── http-server.ts            # HTTP + WebSocket 服务
│       │   └── package.json
│       ├── package.json
│       └── README.md
└── [原有 OpenClaw 源码]
```

## 🏗️ 架构设计

```
┌─────────────────────────────────────┐
│   Tauri 2.0 (Rust + React)          │  ← Windows 原生 GUI
│   - 系统托盘 / 通知 / 窗口管理       │
│   - 初始化向导 / 聊天界面            │
└─────────────────┬───────────────────┘
                  │ IPC (Tauri Commands)
┌─────────────────▼───────────────────┐
│   Node.js Backend                   │  ← 本地 API 服务
│   - HTTP Server (端口 18790)         │
│   - WebSocket 实时推送               │
│   - Gateway 进程管理                 │
└─────────────────┬───────────────────┘
                  │ CLI / API
┌─────────────────▼───────────────────┐
│   OpenClaw Gateway (原有)           │  ← 核心功能
│   - 消息渠道集成                     │
│   - AI 模型调用                      │
│   - 插件系统                         │
└─────────────────────────────────────┘
```

## 🚀 快速开始

### 环境要求

**Windows:**
- Node.js ≥ 22
- Rust (通过 rustup 安装)
- Git

**Linux (开发):**
- Node.js ≥ 22
- Rust
- webkit2gtk4.1-devel
- gtk3-devel

### 安装步骤

#### 1. 安装 Rust (Windows)

```powershell
# 方法 1: 使用 winget
winget install Rustlang.Rustup

# 方法 2: 访问 https://rustup.rs 下载安装
```

#### 2. 克隆项目

```bash
git clone https://github.com/openclaw/openclaw.git djkkoClaw
cd djkkoClaw/apps/desktop
```

#### 3. 安装依赖

```bash
# 前端 + Tauri
pnpm install

# Node.js 后端
cd src/node-backend
pnpm install
cd ../..
```

#### 4. 启动开发环境

**终端 1 - Node.js 后端:**
```bash
cd apps/desktop/src/node-backend
pnpm dev
```

**终端 2 - Tauri 桌面应用:**
```bash
cd apps/desktop
pnpm tauri dev
```

### 构建发布版

```bash
cd apps/desktop
pnpm tauri build
```

构建产物位置:
- Windows: `src-tauri/target/release/bundle/nsis/`
- 安装包：`OpenClaw_0.1.0_x64-setup.exe`

## 📖 功能说明

### 1. 初始化向导

首次启动时会自动进入初始化流程：

1. **选择 AI 模型** - 从预设模型中选择
2. **连接消息渠道** - 选择要使用的平台
3. **完成配置** - 确认并保存

配置保存在本地，下次启动自动加载。

### 2. 主界面功能

- **聊天对话** - 与 AI 自由交流
- **会话管理** - 查看历史对话
- **渠道状态** - 显示已连接的消息渠道
- **后端状态** - 实时显示服务状态

### 3. 系统托盘

右键菜单功能：
- 显示主窗口
- 退出应用

### 4. 命令行兼容

原有命令行功能保持不变：

```bash
# 启动 Gateway
openclaw gateway --port 18789

# 发送消息
openclaw message send --to +1234567890 --message "Hello"

# 查看状态
openclaw status
```

## 🔧 开发指南

### Tauri Commands (Rust → Frontend)

```typescript
import { invoke } from '@tauri-apps/api/core'

// 发送消息
await invoke('send_message', { content: 'Hello', target: null })

// 获取状态
const status = await invoke('get_status')

// 启动后端
await invoke('start_backend_cmd')

// 保存配置
await invoke('save_config', { config: {...} })
```

### HTTP API (Node.js Backend)

```
GET  /health              # 健康检查
GET  /status              # 后端状态
GET  /sessions            # 会话列表
GET  /sessions/:id/messages  # 消息历史
POST /message/send        # 发送消息
POST /gateway/start       # 启动 Gateway
POST /gateway/stop        # 停止 Gateway
GET  /config              # 获取配置
POST /config              # 保存配置
```

### WebSocket 事件

连接：`ws://127.0.0.1:18790/ws`

事件类型：
- `status` - 状态更新
- `message` - 新消息
- `gateway` - Gateway 状态变化

## 📝 配置说明

### 模型配置

编辑 `apps/desktop/src/pages/OnboardingPage.tsx`:

```typescript
const MODELS = [
  { id: 'dashscope-coding/qwen3.5-plus', name: 'Qwen3.5 Plus', provider: '通义千问' },
  // 添加更多模型...
]
```

### 渠道配置

编辑 `apps/desktop/src/pages/OnboardingPage.tsx`:

```typescript
const CHANNELS = [
  { id: 'feishu', name: '飞书', icon: '📱' },
  // 添加更多渠道...
]
```

### 主题颜色

编辑 `apps/desktop/tailwind.config.js`:

```javascript
colors: {
  primary: {
    500: '#f97316',  // 主色调
    600: '#ea580c',
  }
}
```

## 🐛 故障排查

### Rust 编译错误

```bash
# 清理构建缓存
cd apps/desktop/src-tauri
cargo clean

# 重新构建
pnpm tauri build
```

### Node.js 后端启动失败

```bash
# 检查端口占用
netstat -ano | findstr :18790

# 检查依赖
cd apps/desktop/src/node-backend
pnpm install
```

### Tauri 窗口无法打开

1. 检查 webkit2gtk 依赖 (Linux)
2. 检查 Windows WebView2 (Windows)
3. 查看详细日志：`src-tauri/target/debug/`

## 📦 发布流程

### Windows 安装包

1. 更新版本号：`package.json` 和 `tauri.conf.json`
2. 构建：`pnpm tauri build`
3. 安装包在：`src-tauri/target/release/bundle/nsis/`

### 代码签名 (可选)

编辑 `tauri.conf.json`:

```json
{
  "bundle": {
    "windows": {
      "certificateThumbprint": "YOUR_CERT_HASH",
      "digestAlgorithm": "sha256",
      "timestampUrl": "http://timestamp.digicert.com"
    }
  }
}
```

## 🎯 开发计划

### MVP (已完成)
- [x] 项目骨架
- [x] 欢迎页面
- [x] 初始化向导
- [x] 聊天界面
- [x] 系统托盘
- [x] Node.js 后端

### 阶段 2 (进行中)
- [ ] 真实消息发送 (集成 Gateway)
- [ ] 会话历史加载
- [ ] 文件上传功能
- [ ] 图片预览

### 阶段 3 (计划中)
- [ ] 设置页面
- [ ] 自动更新
- [ ] 开机自启
- [ ] 全局快捷键
- [ ] 系统通知

## 📄 许可证

MIT License - 与 OpenClaw 主项目保持一致

## 🙏 致谢

- [OpenClaw](https://github.com/openclaw/openclaw) - 核心功能
- [Tauri](https://tauri.app/) - 桌面框架
- [React](https://react.dev/) - 前端框架

---

**开发团队**: OpenClaw Community  
**版本**: 0.1.0  
**最后更新**: 2026-03-11
