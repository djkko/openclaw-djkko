# 🚀 OpenClaw Desktop 初始化配置指南

本指南帮助你快速完成 OpenClaw Desktop 的初始化和配置。

## 📋 前置要求

在开始之前，请确保：

- [ ] 已安装 Node.js ≥ 22
- [ ] 已安装 Rust (通过 rustup)
- [ ] 已配置 AI 模型 API 密钥
- [ ] (可选) 已注册消息渠道账号 (飞书/微信/Telegram 等)

## 🔧 步骤 1: 安装依赖

### Windows

```powershell
# 1. 安装 Rust (如果未安装)
winget install Rustlang.Rustup

# 2. 进入项目目录
cd djkkoClaw\apps\desktop

# 3. 安装依赖
pnpm install

# 4. 安装后端依赖
cd src\node-backend
pnpm install
cd ..\..
```

### Linux

```bash
# 1. 安装系统依赖
sudo yum install -y gtk3-devel webkit2gtk4.1-devel

# 2. 进入项目目录
cd djkkoClaw/apps/desktop

# 3. 安装依赖
pnpm install

# 4. 安装后端依赖
cd src/node-backend
pnpm install
cd ../..
```

## ⚙️ 步骤 2: 配置 AI 模型

### 方式 1: 通过初始化向导 (推荐)

首次启动应用时会自动进入向导，按照提示选择模型即可。

### 方式 2: 手动配置

编辑配置文件 (创建或修改):

**Windows:** `%APPDATA%\com.openclaw.desktop\config.json`

**Linux:** `~/.config/com.openclaw.desktop/config.json`

```json
{
  "model": "dashscope-coding/qwen3.5-plus",
  "apiKey": "YOUR_API_KEY",
  "channels": ["feishu"],
  "onboarding_completed": true
}
```

### 可用模型列表

| 模型 ID | 名称 | Provider | 推荐用途 |
|--------|------|----------|----------|
| `dashscope-coding/qwen3.5-plus` | Qwen3.5 Plus | 通义千问 | 通用对话 |
| `dashscope-us/qwen3-max-2025-09-23` | Qwen3 Max | 通义千问 | 复杂任务 |
| `openai/gpt-4o` | GPT-4o | OpenAI | 英文对话 |
| `anthropic/claude-sonnet-4-5-20250929` | Claude Sonnet | Anthropic | 长文本 |

## 📱 步骤 3: 配置消息渠道

### 飞书 (Feishu)

1. 登录 [飞书开放平台](https://open.feishu.cn/)
2. 创建企业自建应用
3. 获取 `App ID` 和 `App Secret`
4. 配置事件订阅
5. 在 OpenClaw 配置中填入凭证

### 微信 (WeChat)

⚠️ 需要企业微信账号

1. 登录 [企业微信管理后台](https://work.weixin.qq.com/)
2. 创建自建应用
3. 获取 `Corp ID` 和 `Secret`
4. 配置可信域名

### Telegram

1. 联系 [@BotFather](https://t.me/BotFather)
2. 发送 `/newbot` 创建机器人
3. 获取 `Bot Token`
4. 在配置中填入 Token

### Discord

1. 访问 [Discord Developer Portal](https://discord.com/developers/applications)
2. 创建新应用
3. 创建 Bot
4. 获取 `Bot Token`

## 🎨 步骤 4: 自定义界面

### 修改主题颜色

编辑 `apps/desktop/tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        500: '#f97316',  // 主色调 - 橙色
        600: '#ea580c',
      }
    }
  }
}
```

### 修改应用名称

编辑 `apps/desktop/src-tauri/tauri.conf.json`:

```json
{
  "productName": "你的应用名称"
}
```

### 修改图标

替换图标文件：

```
apps/desktop/src-tauri/icons/
├── icon.ico          # Windows 图标
├── icon.icns         # macOS 图标
├── 32x32.png
├── 128x128.png
└── 128x128@2x.png
```

## 🚀 步骤 5: 启动应用

### 开发模式

```bash
# 终端 1 - 启动后端
cd apps/desktop/src/node-backend
pnpm dev

# 终端 2 - 启动桌面应用
cd apps/desktop
pnpm tauri dev
```

### 生产模式

```bash
# 构建安装包
cd apps/desktop
pnpm tauri build

# Windows 安装包位置
# src-tauri/target/release/bundle/nsis/OpenClaw_0.1.0_x64-setup.exe
```

## 🔍 步骤 6: 验证配置

### 检查后端状态

访问：http://127.0.0.1:18790/health

预期响应:
```json
{
  "status": "ok",
  "gatewayReady": true,
  "timestamp": 1234567890
}
```

### 检查 Gateway

```bash
openclaw status
```

### 测试消息发送

```bash
openclaw message send --to <your-channel> --message "Hello from Desktop"
```

## ❓ 常见问题

### Q: 初始化向导不出现？

A: 删除配置文件重新启动：
- Windows: 删除 `%APPDATA%\com.openclaw.desktop\config.json`
- Linux: 删除 `~/.config/com.openclaw.desktop/config.json`

### Q: 后端启动失败？

A: 检查端口占用：
```bash
# Windows
netstat -ano | findstr :18790

# Linux
lsof -i :18790
```

### Q: 模型调用失败？

A: 检查 API 密钥配置：
1. 确认密钥正确
2. 检查网络连接
3. 查看日志：`apps/desktop/src-tauri/target/debug/`

### Q: 消息渠道无法连接？

A: 验证渠道配置：
1. 检查 App ID/Secret 是否正确
2. 确认回调 URL 配置
3. 查看渠道平台日志

## 📞 获取帮助

- **文档**: `/apps/desktop/README.md`
- **GitHub Issues**: https://github.com/openclaw/openclaw/issues
- **Discord**: https://discord.gg/clawd

---

**最后更新**: 2026-03-11
