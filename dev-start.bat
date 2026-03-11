@echo off
REM OpenClaw Desktop 快速启动脚本 (Windows)
REM 用途：一键启动开发环境

echo 🦞 OpenClaw Desktop - 开发环境启动
echo ==================================
echo.

REM 检查 Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到 Node.js
    echo    请安装 Node.js ≥ 22: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=2 delims=v." %%i in ('node -v') do set NODE_VERSION=%%i
if %NODE_VERSION% LSS 22 (
    echo ❌ 错误：Node.js 版本过低
    echo    请升级至 Node.js ≥ 22
    pause
    exit /b 1
)

echo ✅ Node.js: v%NODE_VERSION%

REM 检查 pnpm
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  未找到 pnpm，尝试启用 corepack...
    corepack enable
)

echo ✅ pnpm: 已安装

REM 检查 Rust
where rustc >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到 Rust
    echo    请安装 Rust: https://rustup.rs/
    pause
    exit /b 1
)

echo ✅ Rust: 已安装

echo.
echo ==================================
echo 启动说明
echo ==================================
echo.
echo 提示：需要两个终端窗口
echo.
echo [终端 1] Node.js 后端:
echo   cd src\node-backend
echo   pnpm dev
echo.
echo [终端 2] Tauri 桌面应用:
echo   pnpm tauri dev
echo.

set /p AUTO_START="是否自动启动开发环境？(y/n) "

if /i "%AUTO_START%"=="y" (
    echo.
    echo 🚀 正在启动...
    echo.
    
    REM 启动后端 (后台)
    start "OpenClaw Backend" cmd /k "cd src\node-backend && pnpm dev"
    
    timeout /t 3 /nobreak >nul
    
    REM 启动 Tauri
    echo 🚀 启动 Tauri 桌面应用...
    pnpm tauri dev
) else (
    echo.
    echo 👋 好的，请手动在两个终端中分别运行上述命令
    echo.
)

pause
