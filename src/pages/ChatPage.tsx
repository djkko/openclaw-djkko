import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'

interface ChatPageProps {
  config: AppConfig
}

interface AppConfig {
  model: string
  channels: string[]
  onboarding_completed: boolean
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export default function ChatPage({ config }: ChatPageProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [backendStatus, setBackendStatus] = useState<{ running: boolean } | null>(null)

  useEffect(() => {
    fetchBackendStatus()
  }, [])

  async function fetchBackendStatus() {
    try {
      const status = await invoke<any>('get_status')
      setBackendStatus(status)
    } catch (error) {
      console.error('获取状态失败:', error)
    }
  }

  async function handleSend() {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await invoke<any>('send_message', {
        content: userMessage.content,
        target: null,
      })

      const assistantMessage: Message = {
        id: response.message_id,
        role: 'assistant',
        content: '这是 AI 回复（演示）',
        timestamp: Date.now(),
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('发送失败:', error)
      // 添加错误提示消息
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: '发送失败，请稍后重试',
        timestamp: Date.now(),
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-xl">🦞</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">OpenClaw</h1>
              <p className="text-xs text-gray-500">{config.model.split('/')[1]}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Backend Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full">
              <div className={`w-2 h-2 rounded-full ${backendStatus?.running ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-xs text-gray-600">
                {backendStatus?.running ? '后端运行中' : '后端未连接'}
              </span>
            </div>

            {/* Settings Button */}
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
              <span className="text-xl">⚙️</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <button className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg font-medium hover:from-orange-600 hover:to-red-700 transition">
              + 新对话
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">最近对话</h3>
            <div className="space-y-2">
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg cursor-pointer">
                <p className="text-sm font-medium text-gray-900 truncate">当前对话</p>
                <p className="text-xs text-gray-500 mt-1">刚刚</p>
              </div>
              {/* TODO: 动态加载历史对话 */}
            </div>
          </div>

          {/* Channels */}
          <div className="p-4 border-t border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">已连接渠道</h3>
            <div className="flex flex-wrap gap-2">
              {config.channels.map(channel => (
                <span key={channel} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                  {channel}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
                    <span className="text-4xl">👋</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">你好！我是你的 AI 助手</h2>
                  <p className="text-gray-600">有什么我可以帮助你的吗？</p>
                </div>
              ) : (
                messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                          : 'bg-white border border-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <p className={`text-xs mt-2 ${message.role === 'user' ? 'text-orange-100' : 'text-gray-500'}`}>
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-white">
            <div className="max-w-3xl mx-auto">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="输入消息... (Enter 发送)"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  disabled={loading}
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-medium hover:from-orange-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  发送
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">
                AI 生成的内容可能不准确，请核实重要信息
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 px-6 py-2">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>OpenClaw Desktop v0.1.0</span>
          <span>Model: {config.model}</span>
        </div>
      </footer>
    </div>
  )
}
