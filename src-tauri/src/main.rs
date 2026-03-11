// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::process::{Command, Child};
use std::thread;
use std::time::Duration;

static BACKEND_RUNNING: AtomicBool = AtomicBool::new(false);

fn main() {
    // 初始化日志
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info")).init();
    
    log::info!("🦞 OpenClaw Desktop 启动中...");

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            log::info!("应用初始化完成");
            
            // 设置系统托盘
            setup_tray(app)?;
            
            // 自动启动 Node.js 后端
            let app_handle = app.handle().clone();
            thread::spawn(move || {
                if let Err(e) = start_backend(&app_handle) {
                    log::error!("启动后端失败：{}", e);
                }
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            send_message,
            get_status,
            start_backend_cmd,
            stop_backend,
            get_config,
            save_config,
            check_onboarding
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

// 系统托盘设置
fn setup_tray(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    #[cfg(target_os = "windows")]
    {
        use tauri::tray::{TrayIconBuilder, MouseButton};
        use tauri::menu::{Menu, MenuItem};
        
        let show = MenuItem::with_id(app, "show", "显示主窗口", true, None::<&str>)?;
        let quit = MenuItem::with_id(app, "quit", "退出 OpenClaw", true, None::<&str>)?;
        
        let menu = Menu::with_items(app, &[&show, &quit])?;
        
        let _tray = TrayIconBuilder::new()
            .icon(app.default_window_icon().unwrap().clone())
            .menu(&menu)
            .on_menu_event(|app, event| match event.id.as_ref() {
                "show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                "quit" => {
                    // 清理后端进程
                    stop_backend_process();
                    app.exit(0);
                }
                _ => {}
            })
            .build(app)?;
        
        log::info!("系统托盘已创建");
    }
    
    Ok(())
}

// 启动 Node.js 后端
fn start_backend(app: &tauri::AppHandle) -> Result<(), anyhow::Error> {
    if BACKEND_RUNNING.load(Ordering::SeqCst) {
        log::info!("后端已在运行中");
        return Ok(());
    }

    log::info!("正在启动 Node.js 后端...");
    
    // 查找 node-backend 目录
    let backend_path = std::env::current_dir()?
        .join("src")
        .join("node-backend")
        .join("http-server.ts");
    
    if !backend_path.exists() {
        log::warn!("后端文件不存在：{:?}", backend_path);
        return Ok(());
    }
    
    // 使用 tsx 运行 TypeScript
    let mut child = Command::new("tsx")
        .arg(&backend_path)
        .spawn()
        .map_err(|e| anyhow::anyhow!("启动后端失败：{}", e))?;
    
    log::info!("Node.js 后端已启动 (PID: {})", child.id());
    
    // 存储进程句柄 (简化版本，实际应该用更好的方式管理)
    store_backend_process(child);
    BACKEND_RUNNING.store(true, Ordering::SeqCst);
    
    // 等待后端启动
    thread::sleep(Duration::from_secs(2));
    
    // 通知前端后端已就绪
    app.emit("backend-ready", serde_json::json!({
        "running": true,
        "port": 18790
    })).unwrap_or_default();
    
    log::info!("后端启动完成");
    
    Ok(())
}

// 存储后端进程 (简化实现)
fn store_backend_process(_child: Child) {
    // TODO: 使用更好的方式管理进程生命周期
}

// 停止后端进程
fn stop_backend_process() {
    log::info!("停止后端进程...");
    BACKEND_RUNNING.store(false, Ordering::SeqCst);
    // TODO: 实际清理进程
}

// ============ Tauri Commands ============

#[tauri::command]
fn send_message(content: String, target: Option<String>) -> Result<MessageResponse, String> {
    log::info!("发送消息：{}", content);
    
    // TODO: 调用 Node.js 后端 API
    Ok(MessageResponse {
        success: true,
        message_id: format!("msg_{}", chrono::Utc::now().timestamp()),
        content,
    })
}

#[tauri::command]
fn get_status() -> Result<BackendStatus, String> {
    let running = BACKEND_RUNNING.load(Ordering::SeqCst);
    
    Ok(BackendStatus {
        running,
        version: "0.1.0".to_string(),
        gateway_ready: running,
        channels: if running { vec!["feishu".to_string()] } else { vec![] },
    })
}

#[tauri::command]
fn start_backend_cmd() -> Result<(), String> {
    // 这个命令由前端调用，实际启动在 setup 中已完成
    if BACKEND_RUNNING.load(Ordering::SeqCst) {
        return Ok(());
    }
    
    // TODO: 实际启动逻辑
    Ok(())
}

#[tauri::command]
fn stop_backend() -> Result<(), String> {
    stop_backend_process();
    Ok(())
}

#[tauri::command]
fn get_config() -> Result<AppConfig, String> {
    // TODO: 从配置文件读取
    Ok(AppConfig {
        model: "dashscope-coding/qwen3.5-plus".to_string(),
        channels: vec![],
        onboarding_completed: false,
    })
}

#[tauri::command]
fn save_config(config: AppConfig) -> Result<(), String> {
    log::info!("保存配置：{:?}", config);
    // TODO: 写入配置文件
    Ok(())
}

#[tauri::command]
fn check_onboarding() -> Result<bool, String> {
    // TODO: 检查是否完成初始化
    Ok(false)
}

// ============ 数据结构 ============

#[derive(serde::Serialize, serde::Deserialize, Debug)]
struct MessageResponse {
    success: bool,
    message_id: String,
    content: String,
}

#[derive(serde::Serialize, Debug)]
struct BackendStatus {
    running: bool,
    version: String,
    gateway_ready: bool,
    channels: Vec<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Debug)]
struct AppConfig {
    model: String,
    channels: Vec<String>,
    onboarding_completed: bool,
}

// 添加 chrono 依赖用于时间戳