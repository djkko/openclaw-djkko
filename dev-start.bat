@echo off
chcp 65001 >nul
REM OpenClaw Desktop - Quick Start Script (Windows)
REM This script will set up and launch the development environment

echo.
echo ========================================
echo   OpenClaw Desktop - Development Mode
echo ========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js 22 or higher from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

for /f "tokens=2 delims=v." %%i in ('node -v') do set NODE_VERSION=%%i
if %NODE_VERSION% LSS 22 (
    echo [ERROR] Node.js version is too old (v%NODE_VERSION%)
    echo Please upgrade to Node.js 22 or higher
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js v%NODE_VERSION%

REM Check pnpm
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo [INFO] pnpm not found, enabling corepack...
    corepack enable
    if %errorlevel% neq 0 (
        echo [WARN] Failed to enable corepack, please install pnpm manually
        echo Run: npm install -g pnpm
    )
)

echo [OK] pnpm is available

REM Check Rust
where rustc >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Rust is not installed!
    echo Please install Rust from: https://rustup.rs/
    echo.
    pause
    exit /b 1
)

echo [OK] Rust is installed

echo.
echo ========================================
echo   Starting Development Environment
echo ========================================
echo.
echo This script will launch two windows:
echo   1. Backend Server (Node.js)
echo   2. Desktop App (Tauri)
echo.

set /p CONFIRM="Continue? (y/n) "

if /i not "%CONFIRM%"=="y" (
    echo.
    echo Cancelled by user.
    echo.
    echo To start manually:
    echo   Terminal 1: cd src\node-backend ^&^& pnpm dev
    echo   Terminal 2: pnpm tauri dev
    echo.
    pause
    exit /b 0
)

echo.
echo [INFO] Installing dependencies...
echo.

REM Install frontend dependencies
if not exist "node_modules" (
    echo [1/3] Installing frontend dependencies...
    call pnpm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install frontend dependencies
        pause
        exit /b 1
    )
) else (
    echo [SKIP] Frontend dependencies already installed
)

REM Install backend dependencies
if not exist "src\node-backend\node_modules" (
    echo [2/3] Installing backend dependencies...
    cd src\node-backend
    call pnpm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install backend dependencies
        cd ..\..
        pause
        exit /b 1
    )
    cd ..\..
) else (
    echo [SKIP] Backend dependencies already installed
)

echo.
echo [3/3] Starting services...
echo.

REM Start backend server in a new window
echo [INFO] Starting backend server...
start "OpenClaw Backend" cmd /k "cd src\node-backend ^&^& echo Starting backend... ^&^& pnpm dev"

REM Wait for backend to start
echo [INFO] Waiting for backend to start (5 seconds)...
timeout /t 5 /nobreak >nul

REM Start Tauri dev
echo [INFO] Starting Tauri desktop app...
echo.
echo ========================================
echo   Development environment started!
echo ========================================
echo.
echo Backend: http://127.0.0.1:18790
echo.
echo Press Ctrl+C to stop the desktop app
echo The backend window will remain open
echo.

pnpm tauri dev

REM Cleanup (if Tauri exits)
echo.
echo Desktop app closed.
echo You can close the backend window manually.
echo.
pause
