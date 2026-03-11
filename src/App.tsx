import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import WelcomePage from './pages/WelcomePage'
import OnboardingPage from './pages/OnboardingPage'
import ChatPage from './pages/ChatPage'

type AppState = 'welcome' | 'onboarding' | 'chat'

interface AppConfig {
  model: string
  channels: string[]
  onboarding_completed: boolean
}

function App() {
  const [appState, setAppState] = useState<AppState>('welcome')
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkOnboarding()
    
    // 监听后端就绪事件
    const unlisten = listen('backend-ready', (event) => {
      console.log('后端已就绪:', event.payload)
    })
    
    return () => {
      unlisten.then(fn => fn())
    }
  }, [])

  async function checkOnboarding() {
    try {
      const onboardingCompleted = await invoke<boolean>('check_onboarding')
      const cfg = await invoke<AppConfig>('get_config')
      setConfig(cfg)
      
      if (onboardingCompleted) {
        setAppState('chat')
      } else {
        setAppState('onboarding')
      }
    } catch (error) {
      console.error('检查配置失败:', error)
      setAppState('onboarding')
    } finally {
      setLoading(false)
    }
  }

  async function handleOnboardingComplete(newConfig: AppConfig) {
    try {
      await invoke('save_config', { config: newConfig })
      setConfig(newConfig)
      setAppState('chat')
    } catch (error) {
      console.error('保存配置失败:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center animate-pulse">
            <span className="text-3xl">🦞</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">OpenClaw 启动中...</h2>
          <p className="text-gray-500 mt-2">请稍候</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gray-50">
      {appState === 'welcome' && (
        <WelcomePage onStart={() => setAppState('onboarding')} />
      )}
      
      {appState === 'onboarding' && (
        <OnboardingPage onComplete={handleOnboardingComplete} />
      )}
      
      {appState === 'chat' && (
        <ChatPage config={config!} />
      )}
    </div>
  )
}

export default App
