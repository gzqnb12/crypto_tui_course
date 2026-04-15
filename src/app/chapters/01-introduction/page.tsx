import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter01() {
  return (
    <ChapterLayout
      chapterNum="01"
      title="Introduction"
      subtitle="Ink + React TUI 概览 — 当 React 遇上终端"
    >
      <h2>What is Ink? / Ink 是什么？</h2>
      <p>
        <strong>Ink</strong> 是一个用于构建终端用户界面（TUI）的 React 渲染器。
        就像 <code className="inline-code">ReactDOM</code> 将 React 组件渲染到浏览器 DOM，
        <code className="inline-code">react-native</code> 渲染到移动端一样，
        <strong>Ink 将 React 组件渲染到终端</strong>。
      </p>
      <p>
        Ink is a React renderer for the terminal. Just as ReactDOM renders to the browser
        and React Native renders to mobile, Ink renders React components directly into your terminal.
      </p>

      <Callout type="info" title="核心洞察 / Key Insight">
        <p>
          React 本身只是一个「组件模型 + 调度引擎」，真正的渲染由「渲染器」完成。
          Ink 证明了 React 的思想（声明式 UI、组件组合、Hooks）可以应用于任何平台。
        </p>
      </Callout>

      <h2>Why build TUI with React? / 为什么用 React 构建 TUI？</h2>
      <ul>
        <li>
          <strong>Familiar API / 熟悉的 API</strong>：如果你已经会 React，那你已经会了 90% 的 Ink
        </li>
        <li>
          <strong>Declarative UI / 声明式 UI</strong>：告诉终端「应该显示什么」而不是「如何绘制」
        </li>
        <li>
          <strong>Component Reuse / 组件复用</strong>：和 Web React 相同的组件化思维
        </li>
        <li>
          <strong>Hooks Ecosystem / Hooks 生态</strong>：useState、useEffect、useCallback 完全可用
        </li>
        <li>
          <strong>Flexbox Layout / Flexbox 布局</strong>：Ink 使用 Yoga（Facebook 的 Flexbox 引擎），和 React Native 一样
        </li>
      </ul>

      <h2>Web React vs Terminal React / 对比</h2>
      <p>
        让我们对比 Web React 和 Ink（Terminal React）的关键区别：
      </p>

      <div className="overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-card-border">
              <th className="text-left py-3 px-4 text-accent font-semibold">Concept 概念</th>
              <th className="text-left py-3 px-4 text-accent-green font-semibold">Web React (ReactDOM)</th>
              <th className="text-left py-3 px-4 text-accent-purple font-semibold">Terminal React (Ink)</th>
            </tr>
          </thead>
          <tbody className="text-gray-300">
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Mounting 挂载</td>
              <td className="py-3 px-4"><code className="inline-code">ReactDOM.render()</code></td>
              <td className="py-3 px-4"><code className="inline-code">render()</code> from ink</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Layout Primitives 布局原语</td>
              <td className="py-3 px-4"><code className="inline-code">&lt;div&gt;</code>, <code className="inline-code">&lt;span&gt;</code></td>
              <td className="py-3 px-4"><code className="inline-code">&lt;Box&gt;</code>, <code className="inline-code">&lt;Text&gt;</code></td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Layout Model 布局模型</td>
              <td className="py-3 px-4">CSS (block, flex, grid)</td>
              <td className="py-3 px-4">Yoga (Flexbox only)</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Styling 样式</td>
              <td className="py-3 px-4">CSS classes / inline styles</td>
              <td className="py-3 px-4">Props: <code className="inline-code">color</code>, <code className="inline-code">bold</code>, <code className="inline-code">borderStyle</code></td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">User Input 用户输入</td>
              <td className="py-3 px-4"><code className="inline-code">onClick</code>, <code className="inline-code">onKeyDown</code></td>
              <td className="py-3 px-4"><code className="inline-code">useInput()</code> hook</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Exit 退出</td>
              <td className="py-3 px-4">Close browser tab</td>
              <td className="py-3 px-4"><code className="inline-code">exit()</code> + <code className="inline-code">waitUntilExit()</code></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>CRYPTO-TUI Project / 项目简介</h2>
      <p>
        本教程使用的 <strong>CRYPTO-TUI</strong> 是一个终端加密货币价格追踪器，
        它展示了 Ink + React 的所有核心特性：
      </p>
      <ul>
        <li>实时从 Binance API 获取价格数据并自动每 5 秒刷新</li>
        <li>使用 Unicode 字符绘制 Sparkline 迷你图表</li>
        <li>Vim 风格的键盘导航（j/k 上下移动，$ 添加币种，d 删除）</li>
        <li>双模式输入系统（Normal mode / Input mode）</li>
        <li>智能端点探测（Endpoint failover）</li>
        <li>组件化设计：Header、PriceCard、Sparkline、StatusBar</li>
      </ul>

      <h3>Tech Stack / 技术栈</h3>
      <CodeBlock
        filename="package.json (dependencies)"
        language="json"
        code={`{
  "dependencies": {
    "ink": "^5.2.0",        // React renderer for terminal
    "react": "^18.3.1"      // The React we know and love
  },
  "devDependencies": {
    "typescript": "^5.6.0", // Type safety
    "tsx": "^4.19.0",       // TS executor for dev mode
    "@types/react": "^18.3.12",
    "@types/node": "^25.6.0"
  }
}`}
      />

      <Callout type="tip" title="只需两个运行时依赖 / Only 2 runtime deps">
        <p>
          CRYPTO-TUI 只依赖 <code className="inline-code">ink</code> 和{" "}
          <code className="inline-code">react</code> 两个包。Ink 内部使用 Yoga 进行布局计算，
          这和 React Native 使用的是同一个引擎。
        </p>
      </Callout>

      <h2>Key Ink APIs / 核心 API 预览</h2>
      <p>
        在深入源码之前，让我们先快速预览 Ink 提供的核心 API：
      </p>

      <CodeBlock
        filename="Ink Core APIs"
        language="tsx"
        code={`// 1. render() — 挂载 React 树到终端
import { render } from 'ink';
const { waitUntilExit } = render(<App />);

// 2. <Box> — Flexbox 容器（等同于 <div>）
<Box flexDirection="column" padding={1} borderStyle="round">
  {children}
</Box>

// 3. <Text> — 文本输出（等同于 <span>）
<Text color="green" bold>Hello, Terminal!</Text>

// 4. useInput() — 键盘输入 Hook
import { useInput } from 'ink';
useInput((input, key) => {
  if (input === 'q') exit();
  if (key.upArrow) moveUp();
});

// 5. useApp() — 应用生命周期
import { useApp } from 'ink';
const { exit } = useApp();`}
        highlights={[2, 6, 11, 15, 21]}
      />

      <h2>Course Structure / 课程结构</h2>
      <p>
        本教程按照项目的层级结构，从底层到顶层逐步讲解：
      </p>
      <ol>
        <li><strong>Chapter 02: Project Setup</strong> — 项目结构与入口文件</li>
        <li><strong>Chapter 03: Utility Layer</strong> — API 客户端、币种注册表、格式化工具</li>
        <li><strong>Chapter 04: Custom Hooks</strong> — 数据获取的 React 抽象</li>
        <li><strong>Chapter 05: Components</strong> — Ink 组件设计（Header、PriceCard、Sparkline、StatusBar）</li>
        <li><strong>Chapter 06: App Architecture</strong> — 主组件的状态管理、键盘交互、生命周期</li>
        <li><strong>Chapter 07: Advanced Patterns</strong> — 从项目中提炼的高级架构模式</li>
      </ol>

      <Callout type="info" title="Prerequisites 前置知识">
        <p>
          本课程假设你已经有 React 和 TypeScript 的基础知识。
          如果你会写 React Web 应用，你就能跟上这个教程。
        </p>
      </Callout>
    </ChapterLayout>
  );
}
