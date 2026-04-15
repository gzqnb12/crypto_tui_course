import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter02() {
  return (
    <ChapterLayout
      chapterNum="02"
      title="Project Setup"
      subtitle="项目结构与入口 — 从 npm init 到终端渲染"
    >
      <h2>Project Structure / 项目结构</h2>
      <p>
        CRYPTO-TUI 的目录结构清晰地分为四层：入口、组件、Hooks、工具函数。
        这种分层和 Web React 项目完全一致。
      </p>

      <CodeBlock
        filename="Project Structure"
        language="bash"
        code={`crypto-tui/
├── package.json           # 项目配置与依赖
├── tsconfig.json          # TypeScript 配置
├── src/
│   ├── index.tsx          # 🚀 入口文件 — 启动 + 渲染
│   ├── app.tsx            # 🏠 主应用组件 — 状态 + 键盘 + 布局
│   ├── components/
│   │   ├── Header.tsx     # 🎨 ASCII Logo 横幅
│   │   ├── PriceCard.tsx  # 💰 单个币种价格卡片
│   │   ├── Sparkline.tsx  # 📈 Unicode 迷你图表
│   │   └── StatusBar.tsx  # 📊 底部状态栏
│   ├── hooks/
│   │   └── useBinancePrice.ts  # 🎣 价格轮询 Hooks
│   └── utils/
│       ├── api.ts         # 🌐 Binance API 客户端
│       ├── coins.ts       # 🪙 币种注册表与解析器
│       └── format.ts      # 🔢 数字/价格格式化`}
      />

      <Callout type="pattern" title="Pattern: Layered Architecture 分层架构">
        <p>
          和 Web React 项目一样，TUI 项目也遵循分层原则：
          <strong>utils → hooks → components → app</strong>。
          每一层只依赖下层，不反向依赖。
        </p>
      </Callout>

      <h2>TypeScript Configuration / TS 配置</h2>
      <p>
        TypeScript 配置中有几个关键设置需要注意：
      </p>

      <CodeBlock
        filename="tsconfig.json"
        language="json"
        code={`{
  "compilerOptions": {
    "target": "ES2022",          // 使用现代 JS 特性
    "module": "NodeNext",         // ESM 模块系统
    "moduleResolution": "NodeNext",
    "jsx": "react-jsx",           // ⭐ 自动 JSX 转换，无需 import React
    "strict": true,               // 严格模式
    "outDir": "dist",
    "declaration": true,
    "sourceMap": true,
    "declarationMap": true
  },
  "include": ["src/**/*"]
}`}
        highlights={[6]}
      />

      <Callout type="info" title="react-jsx Transform">
        <p>
          <code className="inline-code">jsx: &quot;react-jsx&quot;</code> 启用了 React 17+ 的自动 JSX 转换。
          这意味着你<strong>不需要</strong>在每个文件顶部写{" "}
          <code className="inline-code">import React from &apos;react&apos;</code>（除非你显式使用 React API）。
          但在入口文件中，我们仍然需要 import React，因为要调用{" "}
          <code className="inline-code">React.createElement</code>。
        </p>
      </Callout>

      <h2>Entry Point: index.tsx / 入口文件详解</h2>
      <p>
        入口文件是整个应用的「发射台」，只有 25 行代码，却完成了三个关键步骤：
      </p>

      <CodeBlock
        filename="src/index.tsx"
        language="tsx"
        code={`#!/usr/bin/env node
import React from "react";
import { render } from "ink";
import App from "./app.js";
import { initBestEndpoint } from "./utils/api.js";

async function main() {
  // Step 1: 探测最佳 API 端点
  process.stdout.write("Connecting to Binance API...");
  const endpoint = await initBestEndpoint();
  process.stdout.write(\`\\r\\x1b[K\`); // 清除当前行（ANSI 转义序列）
  process.stdout.write(\`Connected: \${endpoint}\\n\\n\`);

  // Step 2: 使用 Ink 渲染 React 组件树
  const { waitUntilExit } = render(React.createElement(App));

  // Step 3: 等待应用退出
  await waitUntilExit();
  console.log("\\nGoodbye! Happy trading!\\n");
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});`}
        highlights={[3, 10, 15, 18]}
      />

      <h3>Step 1: Endpoint Probing / 端点探测</h3>
      <p>
        在渲染 UI 之前，先探测 Binance 的多个 API 端点，选择最快可达的那个。
        这是一个「预启动」阶段，使用原生的{" "}
        <code className="inline-code">process.stdout.write</code> 输出信息
        （此时 Ink 还未启动）。
      </p>
      <p>
        <code className="inline-code">{`\\r\\x1b[K`}</code> 是 ANSI 转义序列：
        <code className="inline-code">\\r</code> 回到行首，
        <code className="inline-code">\\x1b[K</code> 清除到行尾。
        这样就能用新消息「覆盖」旧的 &quot;Connecting...&quot; 文字。
      </p>

      <h3>Step 2: Ink render() / Ink 渲染</h3>
      <p>
        <code className="inline-code">render()</code> 是 Ink 的核心 API，
        相当于 Web 中的{" "}
        <code className="inline-code">ReactDOM.render()</code>。
        它接收一个 React 元素，将其渲染到终端，并返回一个包含{" "}
        <code className="inline-code">waitUntilExit</code> 方法的对象。
      </p>

      <CodeBlock
        language="tsx"
        code={`// Web React
ReactDOM.render(<App />, document.getElementById('root'));

// Terminal React (Ink)
const { waitUntilExit } = render(React.createElement(App));
// 注意：这里用 React.createElement 而不是 JSX
// 因为 index.tsx 在 render() 调用上下文中需要显式创建元素`}
        highlights={[2, 5]}
      />

      <Callout type="tip" title="为什么用 React.createElement？">
        <p>
          虽然 <code className="inline-code">jsx: &quot;react-jsx&quot;</code> 支持自动转换，
          但在入口文件中直接用{" "}
          <code className="inline-code">React.createElement(App)</code>{" "}
          更加明确。你也可以写成{" "}
          <code className="inline-code">{`render(<App />)`}</code>，效果完全一样。
        </p>
      </Callout>

      <h3>Step 3: Wait for Exit / 等待退出</h3>
      <p>
        <code className="inline-code">waitUntilExit()</code> 返回一个 Promise，
        在用户按下 <code className="inline-code">q</code> 或{" "}
        <code className="inline-code">Ctrl+C</code> 调用{" "}
        <code className="inline-code">exit()</code> 时 resolve。
        这让 main 函数保持活跃，直到 TUI 完全退出。
      </p>

      <h2>Shebang Line / 可执行脚本</h2>
      <CodeBlock
        language="bash"
        code={`#!/usr/bin/env node`}
      />
      <p>
        文件顶部的 <code className="inline-code">#!/usr/bin/env node</code>{" "}
        是 Unix shebang，让编译后的 JS 文件可以直接作为 CLI 工具执行：
      </p>
      <CodeBlock
        language="bash"
        code={`# 编译后可以直接运行：
chmod +x dist/index.js
./dist/index.js

# 或者通过 npm scripts:
npm run dev    # 开发模式（tsx 直接运行 TS）
npm run start  # 编译 + 运行`}
      />

      <h2>npm Scripts / 运行脚本</h2>
      <CodeBlock
        filename="package.json"
        language="json"
        code={`{
  "type": "module",  // ⭐ 声明为 ESM 模块
  "scripts": {
    "build": "tsc",                    // 编译 TypeScript
    "start": "tsc && node dist/index.js", // 编译 + 运行
    "dev": "tsx src/index.tsx"         // 开发模式（无需编译）
  }
}`}
        highlights={[2, 6]}
      />

      <Callout type="info" title="ESM Module / ESM 模块">
        <p>
          <code className="inline-code">&quot;type&quot;: &quot;module&quot;</code> 告诉 Node.js 这是一个 ESM 项目。
          所有 <code className="inline-code">import</code> 语句使用 ESM 语法，
          文件引用需要带 <code className="inline-code">.js</code> 扩展名
          （即使源文件是 <code className="inline-code">.tsx</code>）。
        </p>
      </Callout>

      <h2>Lifecycle Summary / 生命周期总结</h2>
      <p>
        入口文件定义了应用的完整生命周期：
      </p>
      <CodeBlock
        language="text"
        code={`┌─────────────────────────────────────────┐
│ 1. initBestEndpoint()                   │  Pre-boot: 探测 API
│    ↓ stdout.write("Connecting...")       │
├─────────────────────────────────────────┤
│ 2. render(React.createElement(App))     │  Boot: Ink 接管终端
│    ↓ returns { waitUntilExit }          │
├─────────────────────────────────────────┤
│ 3. App runs with React lifecycle        │  Running: 正常运行
│    ↓ useState, useEffect, useInput...   │
├─────────────────────────────────────────┤
│ 4. User presses 'q' → exit()           │  Shutdown: 用户退出
│    ↓ waitUntilExit() resolves           │
├─────────────────────────────────────────┤
│ 5. console.log("Goodbye!")              │  Post-exit: 清理
│    ↓ process.exit(0)                    │
└─────────────────────────────────────────┘`}
      />

      <Callout type="tip" title="Key Takeaway 关键收获">
        <p>
          Ink TUI 应用的入口模式和 Web React 几乎一样：
          <strong>初始化 → 渲染 → 运行 → 退出</strong>。
          唯一的区别是渲染目标从浏览器 DOM 变成了终端。
        </p>
      </Callout>
    </ChapterLayout>
  );
}
