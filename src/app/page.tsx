import Link from "next/link";

const features = [
  {
    icon: "⚛️",
    title: "React 18",
    desc: "使用熟悉的 React 组件模型、Hooks 和 JSX 构建 TUI",
  },
  {
    icon: "🖥️",
    title: "Ink 5",
    desc: "终端中的 React 渲染器 — 用 Flexbox 布局取代 curses",
  },
  {
    icon: "📊",
    title: "Real-time Data",
    desc: "接入 Binance API，实时轮询并展示加密货币价格",
  },
  {
    icon: "⌨️",
    title: "Keyboard Driven",
    desc: "Vim 风格键盘交互，双模式输入系统",
  },
  {
    icon: "🎣",
    title: "Custom Hooks",
    desc: "学习如何将数据获取逻辑封装为可复用的 React Hooks",
  },
  {
    icon: "🏗️",
    title: "Architecture",
    desc: "掌握 TUI 应用的状态管理、计时器管理和组件设计",
  },
];

const chapters = [
  {
    num: "01",
    title: "Introduction",
    desc: "了解 Ink + React TUI 的核心概念，对比 Web React 和 Terminal React 的区别",
    href: "/chapters/01-introduction",
    color: "from-sky-500/20 to-blue-500/20",
    borderColor: "border-sky-500/30",
  },
  {
    num: "02",
    title: "Project Setup",
    desc: "项目结构、TypeScript 配置、入口文件 — 从启动到渲染的完整流程",
    href: "/chapters/02-setup",
    color: "from-emerald-500/20 to-green-500/20",
    borderColor: "border-emerald-500/30",
  },
  {
    num: "03",
    title: "Utility Layer",
    desc: "构建 API 客户端、币种注册表和格式化工具 — 坚实的基础设施层",
    href: "/chapters/03-utilities",
    color: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-500/30",
  },
  {
    num: "04",
    title: "Custom Hooks",
    desc: "深入理解 useBinancePrice 和 useWatchlist — 数据获取的 React 抽象",
    href: "/chapters/04-hooks",
    color: "from-violet-500/20 to-purple-500/20",
    borderColor: "border-violet-500/30",
  },
  {
    num: "05",
    title: "Components",
    desc: "Header、PriceCard、Sparkline、StatusBar — 用 Ink 构建终端 UI 组件",
    href: "/chapters/05-components",
    color: "from-rose-500/20 to-pink-500/20",
    borderColor: "border-rose-500/30",
  },
  {
    num: "06",
    title: "App Architecture",
    desc: "主应用组件的完整架构 — 状态管理、键盘处理、生命周期",
    href: "/chapters/06-app",
    color: "from-cyan-500/20 to-teal-500/20",
    borderColor: "border-cyan-500/30",
  },
  {
    num: "07",
    title: "Advanced Patterns",
    desc: "Ref 模式、闪烁消息、乐观更新 — 从项目中提炼的高级架构模式",
    href: "/chapters/07-patterns",
    color: "from-fuchsia-500/20 to-indigo-500/20",
    borderColor: "border-fuchsia-500/30",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-purple-500/10" />
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          {/* Terminal window */}
          <div className="inline-block mb-8">
            <div className="bg-code-bg border border-card-border rounded-xl overflow-hidden shadow-2xl shadow-sky-500/10">
              <div className="flex items-center gap-2 px-4 py-2.5 bg-[#161b22] border-b border-card-border">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
                <span className="ml-4 text-xs text-gray-500 font-mono">
                  crypto-tui
                </span>
              </div>
              <pre className="px-6 py-4 text-left text-sm leading-relaxed font-mono">
                <span className="text-yellow-400">{`   ██████╗██████╗ ██╗   ██╗██████╗ ████████╗ ██████╗\n`}</span>
                <span className="text-yellow-400">{`  ██╔════╝██╔══██╗╚██╗ ██╔╝██╔══██╗╚══██╔══╝██╔═══██╗\n`}</span>
                <span className="text-yellow-400">{`  ██║     ██████╔╝ ╚████╔╝ ██████╔╝   ██║   ██║   ██║\n`}</span>
                <span className="text-yellow-400">{`  ██║     ██╔══██╗  ╚██╔╝  ██╔═══╝    ██║   ██║   ██║\n`}</span>
                <span className="text-yellow-400">{`  ╚██████╗██║  ██║   ██║   ██║        ██║   ╚██████╔╝\n`}</span>
                <span className="text-yellow-400">{`   ╚═════╝╚═╝  ╚═╝   ╚═╝   ╚═╝        ╚═╝    ╚═════╝\n`}</span>
                <span className="text-gray-500">{`\n  Powered by `}</span>
                <span className="text-sky-400">Ink</span>
                <span className="text-gray-500">{` + `}</span>
                <span className="text-sky-400">React</span>
                <span className="text-gray-500">{` | Built with `}</span>
                <span className="text-sky-400">TypeScript</span>
              </pre>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Ink + React{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-purple-400">
              TUI 实战教程
            </span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-2">
            通过构建一个真实的加密货币终端价格追踪器，从零掌握 Ink + React 终端
            UI 开发
          </p>
          <p className="text-sm text-gray-500 mb-8">
            Learn to build Terminal UIs with React — a hands-on course using the
            CRYPTO-TUI project
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/chapters/01-introduction"
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-black font-semibold rounded-lg hover:bg-sky-300 transition-colors"
            >
              Start Learning &rarr;
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 border border-card-border text-gray-300 rounded-lg hover:bg-white/5 transition-colors"
            >
              View Source
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-center text-2xl font-bold text-white mb-2">
          What You&apos;ll Learn / 你将学到
        </h2>
        <p className="text-center text-gray-500 mb-10">
          从项目实战中提炼的核心技能
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-card-bg border border-card-border rounded-lg p-5 hover:border-accent/30 transition-colors"
            >
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="text-white font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chapter Grid */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-center text-2xl font-bold text-white mb-2">
          Course Chapters / 课程大纲
        </h2>
        <p className="text-center text-gray-500 mb-10">
          7 个章节，循序渐进，从基础到高级
        </p>
        <div className="grid grid-cols-1 gap-4">
          {chapters.map((ch) => (
            <Link
              key={ch.num}
              href={ch.href}
              className={`group block bg-gradient-to-r ${ch.color} border ${ch.borderColor} rounded-lg p-5 hover:scale-[1.01] transition-all`}
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-2xl font-bold text-gray-600 group-hover:text-gray-400 transition-colors">
                  {ch.num}
                </span>
                <div>
                  <h3 className="text-white font-semibold text-lg group-hover:text-accent transition-colors">
                    {ch.title}
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">{ch.desc}</p>
                </div>
                <span className="ml-auto text-gray-600 group-hover:text-accent group-hover:translate-x-1 transition-all text-xl">
                  &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Architecture Diagram */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-center text-2xl font-bold text-white mb-2">
          Architecture Overview / 架构概览
        </h2>
        <p className="text-center text-gray-500 mb-10">
          CRYPTO-TUI 的整体数据流与组件结构
        </p>
        <div className="bg-code-bg border border-card-border rounded-xl p-8 font-mono text-sm">
          <pre className="text-gray-300 leading-relaxed overflow-x-auto">
{`┌─────────────────────────────────────────────────────────────┐
│                     index.tsx (Entry)                        │
│  initBestEndpoint() → render(<App />) → waitUntilExit()     │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                      App Component                          │
│                                                             │
│  State: watchlist Map, inputBuffer, inputMode,              │
│         message, selectedIndex                              │
│                                                             │
│  useInput()  → Keyboard handling (Normal / Input mode)      │
│  useEffect() → Mount defaults, cleanup timers               │
│  useRef()    → timersRef, watchlistRef, messageTimerRef     │
│                                                             │
│  ┌─── Render Tree ───────────────────────────────────────┐  │
│  │  <Header />                  ← ASCII Logo + Help      │  │
│  │  {flash message}             ← 3s ephemeral notice    │  │
│  │  {input bar}                 ← Shown in input mode    │  │
│  │  {entries.map(PriceCard)}    ← One per tracked coin   │  │
│  │    └─ <Sparkline />          ← Unicode chart          │  │
│  │  <StatusBar />               ← Stats + key hints      │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────┬───────────────────────────────┬───────────────┘
              │                               │
┌─────────────▼──────────────┐  ┌─────────────▼──────────────┐
│      utils/api.ts          │  │      utils/coins.ts        │
│  Binance REST client       │  │  Coin registry & resolver  │
│  Multi-endpoint failover   │  │  25+ coin aliases          │
│  get24hTicker, getKlines   │  │  Flexible input parsing    │
└────────────────────────────┘  └────────────────────────────┘
              │
┌─────────────▼──────────────┐
│      utils/format.ts       │
│  formatUSD, formatVolume   │
│  formatPercent, formatTime │
└────────────────────────────┘`}
          </pre>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-card-border py-8 text-center text-sm text-gray-600">
        <p>
          Built as a learning resource for{" "}
          <span className="text-accent">Ink + React TUI</span> development
        </p>
        <p className="mt-1">CRYPTO-TUI Course &copy; 2024</p>
      </footer>
    </div>
  );
}
