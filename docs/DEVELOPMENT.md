# 🦞 OpenClaw Desktop - 开发文档

## 📁 项目位置

```
/home/work/source/djkkoClaw/apps/desktop/
```

## 🎯 项目概述

这是 OpenClaw 的 **Windows 桌面客户端**，基于 Tauri 2.0 构建，提供：

- ✅ **原生 GUI** - Windows 原生窗口和系统托盘
- ✅ **初始化向导** - 图形化配置流程
- ✅ **聊天界面** - 现代化的对话 UI
- ✅ **命令行兼容** - 保留原有 CLI 功能
- ✅ **跨平台** - 支持 Windows/macOS/Linux

## 🏗️ 技术架构

### 三层架构

```
┌─────────────────────────────────────────┐
│  前端层 (React + TypeScript)             │
│  - 欢迎页面                              │
│  - 初始化向导                            │
│  - 聊天主界面                            │
│  - Tailwind CSS 样式                     │
└──────────────┬──────────────────────────┘
               │ Tauri Commands
┌──────────────▼──────────────────────────┐
│  中间层 (Rust - Tauri 2.0)               │
│  - 窗口管理                              │
│  - 系统托盘                              │
│  - 进程管理                              │
│  - 文件系统访问                          │
└──────────────┬──────────────────────────┘
               │ HTTP / WebSocket
┌──────────────▼──────────────────────────┐
│  后端层 (Node.js + Express)              │
│  - HTTP API 服务 (端口 18790)            │
│  - WebSocket 实时推送                    │
│  - Gateway 进程管理                      │
│  - 消息渠道集成                          │
└──────────────┬──────────────────────────┘
               │ CLI / API
┌──────────────▼──────────────────────────┐
│  核心层 (OpenClaw Gateway - 原有)        │
│  - AI 模型调用                           │
│  - 插件系统                              │
│  - 渠道适配器                            │
└─────────────────────────────────────────┘
```

## 📂 目录结构详解

```
apps/desktop/
├── src/                              # React 前端源码
│   ├── pages/                        # 页面组件
│   │   ├── WelcomePage.tsx           # 欢迎页面 (品牌展示)
│   │   ├── OnboardingPage.tsx        # 初始化向导 (3 步配置)
│   │   └── ChatPage.tsx              # 聊天主界面
│   ├── App.tsx                       # 主应用组件 (路由管理)
│   ├── main.tsx                      # React 入口
│   ├── index.css                     # 全局样式
│   └── node-backend/                 # Node.js 后端源码
│       ├── http-server.ts            # HTTP + WebSocket 服务
│       ├── package.json              # 后端依赖
│       └── tsconfig.json             # TypeScript 配置
├── src-tauri/                        # Rust 后端源码
│   ├── src/
│   │   └── main.rs                   # Tauri 主程序 + Commands
│   ├── Cargo.toml                    # Rust 依赖
│   ├── build.rs                      # 构建脚本
│   └── tauri.conf.json               # Tauri 配置
├── docs/                             # 文档
│   └── INITIALIZATION-GUIDE.md       # 初始化配置指南
├── index.html                        # HTML 入口
├── package.json                      # 前端依赖
├── vite.config.ts                    # Vite 构建配置
├── tailwind.config.js                # Tailwind 配置
├── tsconfig.json                     # TypeScript 配置
└── README.md                         # 项目说明文档
```

## 🔧 核心文件说明

### 1. `src/App.tsx` - 应用路由

管理三个页面状态：
- `welcome` - 欢迎页面
- `onboarding` - 初始化向导
- `chat` - 聊天界面

### 2. `src/pages/OnboardingPage.tsx` - 初始化向导

**三步配置流程：**

**Step 1: 选择 AI 模型**
```typescript
const MODELS = [
  { id: 'dashscope-coding/qwen3.5-plus', name: 'Qwen3.5 Plus' },
  // ...更多模型
]
```

**Step 2: 选择消息渠道**
```typescript
const CHANNELS = [
  { id: 'feishu', name: '飞书', icon: '📱' },
  // ...更多渠道
]
```

**Step 3: 确认配置**
- 显示选择的模型和渠道
- 保存到本地配置

### 3. `src-tauri/src/main.rs` - Rust 后端

**核心功能：**

```rust
// Tauri Commands
#[tauri::command]
fn send_message(...) -> Result<...>  // 发送消息

#[tauri::command]
fn get_status() -> Result<...>       // 获取后端状态

#[tauri::command]
fn start_backend_cmd() -> Result<...> // 启动 Node.js 后端

#[tauri::command]
fn save_config(...) -> Result<...>   // 保存配置

#[tauri::command]
fn check_onboarding() -> Result<...> // 检查是否完成初始化
```

**系统托盘：**
- 右键菜单：显示窗口 / 退出
- 托盘图标：OpenClaw Logo

### 4. `src/node-backend/http-server.ts` - Node.js 服务

**HTTP API：**

| 端点 | 方法 | 说明 |
|------|------|------|
| `/health` | GET | 健康检查 |
| `/status` | GET | 后端状态 |
| `/message/send` | POST | 发送消息 |
| `/sessions` | GET | 会话列表 |
| `/gateway/start` | POST | 启动 Gateway |
| `/config` | GET/POST | 配置管理 |

**WebSocket 事件：**

```typescript
// 连接：ws://127.0.0.1:18790/ws

// 事件类型
{ type: 'status', data: {...} }     // 状态更新
{ type: 'message', data: {...} }    // 新消息
{ type: 'gateway', status: '...' }  // Gateway 状态
```

## 🚀 开发流程

### 环境准备

```bash
# 1. 安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 2. 安装 Node.js (使用 nvm 或官方安装包)
# 确保版本 ≥ 22

# 3. 安装 pnpm
corepack enable
```

### 启动开发环境

```bash
# 终端 1 - Node.js 后端
cd /home/work/source/djkkoClaw/apps/desktop/src/node-backend
pnpm install  # 首次运行
pnpm dev

# 终端 2 - Tauri 桌面应用
cd /home/work/source/djkkoClaw/apps/desktop
pnpm install  # 首次运行
pnpm tauri dev
```

### 构建发布版

```bash
cd /home/work/source/djkkoClaw/apps/desktop
pnpm tauri build
```

**构建产物：**
- Windows: `src-tauri/target/release/bundle/nsis/OpenClaw_0.1.0_x64-setup.exe`
- Linux: `src-tauri/target/release/bundle/deb/openclaw-desktop_0.1.0_amd64.deb`

## 🎨 UI 组件说明

### WelcomePage - 欢迎页面

**元素：**
- Logo (🦞 龙虾图标)
- 标题和副标题
- 三个功能卡片 (对话/文件/搜索)
- "开始使用" 按钮

**样式：**
- 渐变背景
- 卡片阴影
- 动画效果

### OnboardingPage - 初始化向导

**进度条：** 显示当前步骤 (1/3, 2/3, 3/3)

**Step 1 - 模型选择：**
- 单选列表
- 显示模型名称和 Provider

**Step 2 - 渠道选择：**
- 多选卡片网格
- 带图标和名称

**Step 3 - 完成：**
- 配置摘要
- 确认按钮

### ChatPage - 聊天界面

**布局：**
- 顶部导航栏 (Logo + 状态)
- 左侧边栏 (会话列表 + 渠道)
- 中间聊天区域 (消息列表 + 输入框)
- 底部状态栏

**功能：**
- 消息气泡 (用户/助理不同样式)
- 加载动画
- 发送按钮
- 回车发送

## 📝 配置管理

### 配置文件位置

**Windows:**
```
%APPDATA%\com.openclaw.desktop\config.json
```

**Linux:**
```
~/.config/com.openclaw.desktop/config.json
```

### 配置结构

```json
{
  "model": "dashscope-coding/qwen3.5-plus",
  "apiKey": "sk-xxx",
  "channels": ["feishu", "telegram"],
  "onboarding_completed": true,
  "window": {
    "width": 1280,
    "height": 800,
    "maximized": false
  }
}
```

## 🔌 扩展开发

### 添加新模型

编辑 `src/pages/OnboardingPage.tsx`:

```typescript
const MODELS = [
  // 添加新模型
  { 
    id: 'provider/model-id', 
    name: '模型名称', 
    provider: 'Provider 名称' 
  },
]
```

### 添加新渠道

编辑 `src/pages/OnboardingPage.tsx`:

```typescript
const CHANNELS = [
  { id: 'new-channel', name: '渠道名称', icon: '🆕' },
]
```

### 自定义主题

编辑 `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        500: '#your-color',  // 主色调
      }
    }
  }
}
```

## 🐛 调试技巧

### 查看日志

**Rust 日志：**
```bash
# 开发模式下自动输出到控制台
# 生产模式查看日志文件
```

**Node.js 日志：**
```bash
# 后端启动时输出到控制台
```

**浏览器控制台：**
```bash
# Tauri 开发模式下按 F12 打开 DevTools
```

### 常见问题

**问题 1: Tauri 窗口无法打开**
```bash
# 检查依赖
cargo clean
pnpm install
```

**问题 2: 后端连接失败**
```bash
# 检查端口占用
netstat -ano | findstr :18790

# 重启后端
pkill -f http-server.ts
pnpm dev
```

**问题 3: 构建失败**
```bash
# 清理并重新构建
cargo clean
rm -rf dist
pnpm tauri build
```

## 📦 发布清单

### 发布前检查

- [ ] 更新版本号 (`package.json` + `tauri.conf.json`)
- [ ] 更新 CHANGELOG
- [ ] 测试所有功能
- [ ] 检查内存泄漏
- [ ] 验证安装包

### 构建命令

```bash
# Windows
pnpm tauri build

# Linux
pnpm tauri build --bundles deb,rpm
```

### 发布渠道

- GitHub Releases
- 官网下载
- 应用商店 (可选)

## 📚 相关资源

- [Tauri 文档](https://tauri.app/)
- [React 文档](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [OpenClaw 主项目](https://github.com/openclaw/openclaw)

---

**维护者**: OpenClaw Team  
**版本**: 0.1.0  
**最后更新**: 2026-03-11
