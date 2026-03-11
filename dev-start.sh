#!/bin/bash
# OpenClaw Desktop 快速启动脚本 (Linux 开发环境)
# 用途：一键启动开发环境

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🦞 OpenClaw Desktop - 开发环境启动"
echo "=================================="
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未找到 Node.js"
    echo "   请安装 Node.js ≥ 22: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 22 ]; then
    echo "❌ 错误：Node.js 版本过低 (当前：v$NODE_VERSION)"
    echo "   请升级至 Node.js ≥ 22"
    exit 1
fi

echo "✅ Node.js: $(node -v)"

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  未找到 pnpm，尝试安装..."
    corepack enable || true
fi

echo "✅ pnpm: $(pnpm -v)"

# 检查 Rust
if ! command -v rustc &> /dev/null; then
    echo "❌ 错误：未找到 Rust"
    echo "   请安装 Rust: https://rustup.rs/"
    exit 1
fi

echo "✅ Rust: $(rustc --version)"

# 检查系统依赖 (Linux)
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo ""
    echo "检查系统依赖..."
    
    if ! pkg-config --exists gtk+-3.0 2>/dev/null; then
        echo "⚠️  未找到 GTK3 开发库"
        echo "   请安装：sudo yum install gtk3-devel"
    else
        echo "✅ GTK3: 已安装"
    fi
fi

echo ""
echo "正在安装依赖..."
echo ""

# 安装前端依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装前端依赖..."
    pnpm install
else
    echo "✅ 前端依赖已安装"
fi

# 安装后端依赖
if [ ! -d "src/node-backend/node_modules" ]; then
    echo "📦 安装后端依赖..."
    cd src/node-backend
    pnpm install
    cd ../..
else
    echo "✅ 后端依赖已安装"
fi

echo ""
echo "=================================="
echo "启动开发环境"
echo "=================================="
echo ""
echo "提示：需要两个终端窗口"
echo ""
echo "终端 1 - Node.js 后端:"
echo "  cd src/node-backend"
echo "  pnpm dev"
echo ""
echo "终端 2 - Tauri 桌面应用:"
echo "  pnpm tauri dev"
echo ""
echo "或者使用以下命令自动启动:"
echo ""

# 询问是否自动启动
read -p "是否自动启动开发环境？(y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    # 启动后端 (后台)
    echo "🚀 启动 Node.js 后端..."
    cd src/node-backend
    pnpm dev &
    BACKEND_PID=$!
    cd ../..
    
    sleep 3
    
    # 启动 Tauri
    echo "🚀 启动 Tauri 桌面应用..."
    pnpm tauri dev
    
    # 清理
    kill $BACKEND_PID 2>/dev/null || true
else
    echo ""
    echo "👋 好的，请手动在两个终端中分别运行上述命令"
    echo ""
fi
