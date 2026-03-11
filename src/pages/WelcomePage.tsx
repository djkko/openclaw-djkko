interface WelcomePageProps {
  onStart: () => void
}

export default function WelcomePage({ onStart }: WelcomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center shadow-2xl">
            <span className="text-5xl">🦞</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          OpenClaw Desktop
        </h1>
        <p className="text-xl text-gray-600 mb-12">
          你的个人 AI 助手 · 现已登陆桌面
        </p>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-3">💬</div>
            <h3 className="font-semibold text-gray-900 mb-2">智能对话</h3>
            <p className="text-gray-600 text-sm">
              与强大的 AI 模型自由交流，获取帮助和灵感
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-3">📁</div>
            <h3 className="font-semibold text-gray-900 mb-2">文件处理</h3>
            <p className="text-gray-600 text-sm">
              分析文档、图片，提取关键信息
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-3">🌐</div>
            <h3 className="font-semibold text-gray-900 mb-2">联网搜索</h3>
            <p className="text-gray-600 text-sm">
              实时获取最新信息，追踪新闻动态
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={onStart}
          className="px-12 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white text-lg font-semibold rounded-xl hover:from-orange-600 hover:to-red-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          开始使用
        </button>

        {/* Footer */}
        <p className="text-gray-400 text-sm mt-8">
          基于 Tauri 2.0 + React · 支持 Windows / macOS / Linux
        </p>
      </div>
    </div>
  )
}
