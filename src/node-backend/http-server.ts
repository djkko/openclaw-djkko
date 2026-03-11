/**
 * OpenClaw Desktop Backend - HTTP Server
 * 
 * 提供本地 API 供 Tauri 前端调用
 * 端口：18790 (仅监听 localhost)
 */

import express from 'express'
import cors from 'cors'
import { WebSocketServer } from 'ws'
import { spawn, ChildProcess } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = 18790
const HOST = '127.0.0.1'

class BackendServer {
  private app: express.Application
  private wss: WebSocketServer | null = null
  private gatewayProcess: ChildProcess | null = null
  private gatewayReady = false
  private clients: Set<any> = new Set()

  constructor() {
    this.app = express()
    this.setupMiddleware()
    this.setupRoutes()
  }

  private setupMiddleware() {
    this.app.use(cors({ origin: '*' }))
    this.app.use(express.json())
  }

  private setupRoutes() {
    // 健康检查
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'ok',
        gatewayReady: this.gatewayReady,
        timestamp: Date.now()
      })
    })

    // 获取后端状态
    this.app.get('/status', (req, res) => {
      res.json({
        running: true,
        version: '0.1.0',
        gatewayReady: this.gatewayReady,
        channels: this.gatewayReady ? ['feishu'] : []
      })
    })

    // 发送消息
    this.app.post('/message/send', async (req, res) => {
      const { content, target } = req.body
      
      if (!content) {
        return res.status(400).json({ error: '消息内容不能为空' })
      }

      try {
        // TODO: 调用 OpenClaw Gateway API
        console.log(`[Message] 发送消息：${content.substring(0, 50)}...`)
        
        const result = {
          success: true,
          messageId: `msg_${Date.now()}`,
          content,
          timestamp: Date.now()
        }
        
        // 广播给所有 WebSocket 客户端
        this.broadcast({
          type: 'message',
          data: result
        })
        
        res.json(result)
      } catch (error: any) {
        res.status(500).json({ error: error.message || '发送失败' })
      }
    })

    // 获取会话列表
    this.app.get('/sessions', (req, res) => {
      res.json({
        sessions: [
          { 
            id: 'current', 
            name: '当前对话', 
            lastMessage: '你好', 
            timestamp: Date.now(),
            unread: 0
          }
        ]
      })
    })

    // 获取消息历史
    this.app.get('/sessions/:id/messages', (req, res) => {
      res.json({
        messages: [],
        hasMore: false
      })
    })

    // 启动 Gateway
    this.app.post('/gateway/start', async (req, res) => {
      try {
        await this.startGateway()
        res.json({ success: true })
      } catch (error: any) {
        res.status(500).json({ error: error.message })
      }
    })

    // 停止 Gateway
    this.app.post('/gateway/stop', (req, res) => {
      this.stopGateway()
      res.json({ success: true })
    })

    // 获取配置
    this.app.get('/config', (req, res) => {
      res.json({
        model: 'dashscope-coding/qwen3.5-plus',
        channels: ['feishu'],
        onboarding_completed: false
      })
    })

    // 保存配置
    this.app.post('/config', (req, res) => {
      const config = req.body
      console.log('[Config] 保存配置:', config)
      // TODO: 写入配置文件
      res.json({ success: true, config })
    })
  }

  private async startGateway(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.gatewayProcess) {
        console.log('[Gateway] 已在运行中')
        resolve()
        return
      }

      console.log('[Gateway] 正在启动...')
      
      // 尝试使用 openclaw 命令
      const gatewayPath = path.join(__dirname, '../../../node_modules/.bin/openclaw')
      
      this.gatewayProcess = spawn(gatewayPath, ['gateway', '--port', '18789'], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env }
      })

      this.gatewayProcess.stdout?.on('data', (data) => {
        console.log(`[Gateway] ${data.toString().trim()}`)
        this.gatewayReady = true
        this.broadcast({ type: 'gateway', status: 'ready' })
      })

      this.gatewayProcess.stderr?.on('data', (data) => {
        console.error(`[Gateway Error] ${data.toString().trim()}`)
      })

      this.gatewayProcess.on('error', (err) => {
        console.error('[Gateway] 启动失败:', err.message)
        reject(err)
      })

      this.gatewayProcess.on('exit', (code) => {
        console.log(`[Gateway] 退出，代码：${code}`)
        this.gatewayReady = false
        this.gatewayProcess = null
        this.broadcast({ type: 'gateway', status: 'stopped' })
      })

      // 假设 2 秒后启动完成
      setTimeout(() => {
        console.log('[Gateway] 启动完成')
        resolve()
      }, 2000)
    })
  }

  private stopGateway() {
    if (this.gatewayProcess) {
      console.log('[Gateway] 正在停止...')
      this.gatewayProcess.kill()
      this.gatewayProcess = null
      this.gatewayReady = false
      this.broadcast({ type: 'gateway', status: 'stopped' })
    }
  }

  private setupWebSocket(server: any) {
    this.wss = new WebSocketServer({ server, path: '/ws' })

    this.wss.on('connection', (ws) => {
      console.log('[WebSocket] 客户端连接')
      this.clients.add(ws)
      
      // 发送当前状态
      ws.send(JSON.stringify({
        type: 'status',
        data: {
          gatewayReady: this.gatewayReady,
          port: PORT
        }
      }))
      
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString())
          console.log('[WebSocket] 收到消息:', data)
        } catch (e) {
          console.error('[WebSocket] 解析消息失败:', e)
        }
      })

      ws.on('close', () => {
        console.log('[WebSocket] 客户端断开')
        this.clients.delete(ws)
      })

      ws.on('error', (error) => {
        console.error('[WebSocket] 错误:', error)
        this.clients.delete(ws)
      })
    })
  }

  private broadcast(data: any) {
    const message = JSON.stringify(data)
    this.clients.forEach(client => {
      if (client.readyState === 1) { // WebSocket.OPEN
        try {
          client.send(message)
        } catch (e) {
          console.error('[WebSocket] 发送失败:', e)
        }
      }
    })
  }

  public start() {
    const server = this.app.listen(PORT, HOST, () => {
      console.log('')
      console.log('🚀 OpenClaw Desktop Backend 已启动')
      console.log(`   HTTP: http://${HOST}:${PORT}`)
      console.log(`   WebSocket: ws://${HOST}:${PORT}/ws`)
      console.log('')
    })

    this.setupWebSocket(server)
  }
}

// 启动服务
const backend = new BackendServer()
backend.start()

console.log('按 Ctrl+C 退出...')

// 优雅退出
process.on('SIGINT', () => {
  console.log('\n正在关闭服务...')
  process.exit(0)
})
