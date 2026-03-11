import { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

interface OnboardingPageProps {
  onComplete: (config: AppConfig) => void
}

interface AppConfig {
  model: string
  channels: string[]
  onboarding_completed: boolean
}

const MODELS = [
  { id: 'dashscope-coding/qwen3.5-plus', name: 'Qwen3.5 Plus', provider: '通义千问' },
  { id: 'dashscope-us/qwen3-max-2025-09-23', name: 'Qwen3 Max', provider: '通义千问' },
  { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'anthropic/claude-sonnet-4-5-20250929', name: 'Claude Sonnet', provider: 'Anthropic' },
]

const CHANNELS = [
  { id: 'feishu', name: '飞书', icon: '📱' },
  { id: 'wechat', name: '微信', icon: '💚' },
  { id: 'telegram', name: 'Telegram', icon: '✈️' },
  { id: 'discord', name: 'Discord', icon: '🎮' },
]

export default function OnboardingPage({ onComplete }: OnboardingPageProps) {
  const [step, setStep] = useState(1)
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id)
  const [selectedChannels, setSelectedChannels] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const totalSteps = 3

  function handleNext() {
    if (step < totalSteps) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  function handleBack() {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  function toggleChannel(channelId: string) {
    setSelectedChannels(prev =>
      prev.includes(channelId)
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    )
  }

  async function handleSubmit() {
    setLoading(true)
    try {
      const config: AppConfig = {
        model: selectedModel,
        channels: selectedChannels.length > 0 ? selectedChannels : ['feishu'],
        onboarding_completed: true,
      }
      
      await invoke('save_config', { config })
      onComplete(config)
    } catch (error) {
      console.error('保存配置失败:', error)
      alert('保存失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Progress Bar */}
        <div className="bg-gray-100 px-8 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">初始化设置</span>
            <span className="text-sm text-gray-500">{step} / {totalSteps}</span>
          </div>
          <div className="w-full bg-gray-300 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-orange-500 to-red-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Step 1: 选择模型 */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">选择 AI 模型</h2>
              <p className="text-gray-600 mb-6">选择你偏好的 AI 模型 provider</p>
              
              <div className="space-y-3">
                {MODELS.map(model => (
                  <button
                    key={model.id}
                    onClick={() => setSelectedModel(model.id)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      selectedModel === model.id
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{model.name}</h3>
                        <p className="text-sm text-gray-500">{model.provider}</p>
                      </div>
                      {selectedModel === model.id && (
                        <span className="text-orange-500 text-xl">✓</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: 选择渠道 */}
          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">连接消息渠道</h2>
              <p className="text-gray-600 mb-6">选择你想要使用的消息平台（可多选）</p>
              
              <div className="grid grid-cols-2 gap-4">
                {CHANNELS.map(channel => (
                  <button
                    key={channel.id}
                    onClick={() => toggleChannel(channel.id)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedChannels.includes(channel.id)
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-2">{channel.icon}</div>
                      <div className="font-medium text-gray-900">{channel.name}</div>
                      {selectedChannels.includes(channel.id) && (
                        <div className="text-sm text-orange-500 mt-1">已选择</div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              
              <p className="text-sm text-gray-500 mt-4">
                💡 提示：稍后可以在设置中随时添加或修改渠道
              </p>
            </div>
          )}

          {/* Step 3: 完成 */}
          {step === 3 && (
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-4xl">✓</span>
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-2">准备就绪！</h2>
              <p className="text-gray-600 mb-6">配置已确认，即将开始使用</p>
              
              <div className="bg-gray-50 rounded-xl p-6 text-left">
                <h3 className="font-semibold text-gray-900 mb-3">你的配置：</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">AI 模型</span>
                    <span className="font-medium text-gray-900">
                      {MODELS.find(m => m.id === selectedModel)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">消息渠道</span>
                    <span className="font-medium text-gray-900">
                      {selectedChannels.length > 0
                        ? selectedChannels.map(id => CHANNELS.find(c => c.id === id)?.name).join(', ')
                        : '飞书'
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="px-8 py-6 bg-gray-50 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={handleBack}
              className="px-6 py-3 text-gray-700 font-medium hover:bg-gray-200 rounded-lg transition"
            >
              上一步
            </button>
          ) : (
            <div />
          )}
          
          <button
            onClick={handleNext}
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '保存中...' : step === totalSteps ? '完成' : '下一步'}
          </button>
        </div>
      </div>
    </div>
  )
}
