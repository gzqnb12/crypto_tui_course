import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter05() {
  return (
    <ChapterLayout
      chapterNum="05"
      title="Components"
      subtitle="Ink 组件设计 — Header, Sparkline, StatusBar, PriceCard"
    >
      <h2>Overview / 概览</h2>
      <p>
        CRYPTO-TUI 有四个 UI 组件，每个都展示了 Ink 的不同特性。
        从简单到复杂逐个分析：
      </p>

      <CodeBlock
        language="text"
        code={`组件复杂度递增：

Header.tsx     ★☆☆☆  纯静态展示
Sparkline.tsx  ★★☆☆  数据转换 + Unicode 渲染
StatusBar.tsx  ★★★☆  条件渲染 + Props 驱动
PriceCard.tsx  ★★★★  多状态处理 + 组合布局`}
      />

      <h2>1. Header — ASCII Art Banner / ASCII 横幅</h2>
      <p>
        最简单的组件，纯静态内容。但它展示了 Ink 的基础布局原语：
      </p>

      <CodeBlock
        filename="src/components/Header.tsx"
        language="tsx"
        code={`import React from "react";
import { Box, Text } from "ink";

const LOGO = \`
   ██████╗██████╗ ██╗   ██╗██████╗ ████████╗ ██████╗ 
  ██╔════╝██╔══██╗╚██╗ ██╔╝██╔══██╗╚══██╔══╝██╔═══██╗
  ██║     ██████╔╝ ╚████╔╝ ██████╔╝   ██║   ██║   ██║
  ██║     ██╔══██╗  ╚██╔╝  ██╔═══╝    ██║   ██║   ██║
  ╚██████╗██║  ██║   ██║   ██║        ██║   ╚██████╔╝
   ╚═════╝╚═╝  ╚═╝   ╚═╝   ╚═╝        ╚═╝    ╚═════╝ 
\`.trimStart();

export default function Header(): React.ReactElement {
  return (
    <Box flexDirection="column" paddingX={1}>
      {/* 黄色加粗的 ASCII Logo */}
      <Text color="yellow" bold>{LOGO}</Text>
      
      {/* 帮助提示行 — 多个 <Text> 内联组合 */}
      <Box>
        <Text color="gray">{"  "}Powered by Binance API | Type </Text>
        <Text color="cyan" bold>$btc</Text>
        <Text color="gray"> to add a coin | Press </Text>
        <Text color="cyan" bold>q</Text>
        <Text color="gray"> to quit</Text>
      </Box>
      
      {/* 分隔线 */}
      <Box marginTop={1}>
        <Text color="gray">
          ─────────────────────────────────────────────────────────────
        </Text>
      </Box>
    </Box>
  );
}`}
        highlights={[16, 18, 22]}
      />

      <Callout type="info" title="Ink Layout 101">
        <p>
          <code className="inline-code">&lt;Box&gt;</code> 是 Ink 的 flexbox 容器，
          默认 <code className="inline-code">flexDirection=&quot;row&quot;</code>（水平排列）。
          设置 <code className="inline-code">flexDirection=&quot;column&quot;</code> 变为垂直排列。
          <code className="inline-code">paddingX</code> 设置水平内边距（以字符为单位）。
        </p>
      </Callout>

      <h2>2. Sparkline — Unicode Chart / 迷你图表</h2>
      <p>
        这个组件将 K 线数据转换为 Unicode 方块字符，在终端中绘制「迷你图表」。
        这是一个纯数据转换组件。
      </p>

      <CodeBlock
        filename="src/components/Sparkline.tsx"
        language="tsx"
        code={`import React from "react";
import { Box, Text } from "ink";
import type { Kline } from "../utils/api.js";

// 8 级 Unicode 方块字符 — 从低到高
const BLOCKS = ["▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"];

export default function Sparkline({
  klines,
  width = 24,
}: { klines: Kline[]; width?: number }): React.ReactElement {
  
  // 无数据时显示占位线
  if (klines.length === 0) {
    return <Text color="gray">{"─".repeat(width)}</Text>;
  }

  // 提取收盘价
  const closes = klines.map((k) => parseFloat(k.close));
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const range = max - min || 1;  // 避免除以零

  // 重采样：将数据点数量适配到 width
  const step = Math.max(1, Math.floor(closes.length / width));
  const sampled: number[] = [];
  for (let i = 0; i < closes.length && sampled.length < width; i += step) {
    sampled.push(closes[i]!);
  }

  // 判断趋势：最后一个值 vs 第一个值
  const first = sampled[0]!;
  const last = sampled[sampled.length - 1]!;
  const trending = last >= first;

  // 将价格映射到 0-7 的方块索引
  const chars = sampled.map((v) => {
    const normalized = (v - min) / range;
    const idx = Math.min(
      Math.floor(normalized * (BLOCKS.length - 1)),
      BLOCKS.length - 1
    );
    return BLOCKS[idx];
  });

  return (
    <Box>
      {/* 涨绿跌红 */}
      <Text color={trending ? "green" : "red"}>
        {chars.join("")}
      </Text>
    </Box>
  );
}`}
        highlights={[6, 22, 25, 36, 49]}
      />

      <Callout type="pattern" title="Pattern: Data Transformation Component 数据转换组件">
        <p>
          Sparkline 的核心是<strong>数据转换</strong>：
          Kline[] → 收盘价数组 → 归一化 → Unicode 字符 → 着色输出。
          组件本身没有状态，完全由 props 驱动，是一个纯粹的「数据到视觉」映射器。
        </p>
      </Callout>

      <h3>Sparkline Algorithm / 算法解析</h3>
      <CodeBlock
        language="text"
        code={`输入: klines = [{close: "100"}, {close: "120"}, {close: "90"}, {close: "150"}, ...]

Step 1: 提取收盘价  → [100, 120, 90, 150, ...]
Step 2: 计算范围    → min=90, max=150, range=60
Step 3: 重采样      → 按 width 等距取样
Step 4: 归一化      → [(100-90)/60, (120-90)/60, ...] = [0.17, 0.50, 0.00, 1.00, ...]
Step 5: 映射方块    → [▂, ▄, ▁, █, ...]
Step 6: 着色        → last >= first ? green : red

输出: ▂▄▁█▃▅▇▄▂▅█▆▃  (绿色，因为趋势向上)`}
      />

      <h2>3. StatusBar — Bottom Bar / 底部状态栏</h2>
      <p>
        StatusBar 展示了<strong>条件渲染</strong>和{" "}
        <code className="inline-code">justifyContent</code> 布局：
      </p>

      <CodeBlock
        filename="src/components/StatusBar.tsx"
        language="tsx"
        code={`import React from "react";
import { Box, Text } from "ink";
import { formatTime } from "../utils/format.js";

interface StatusBarProps {
  watchCount: number;
  lastUpdated: Date | null;
  inputMode: boolean;       // ⭐ 根据模式切换显示内容
}

export default function StatusBar({
  watchCount, lastUpdated, inputMode,
}: StatusBarProps): React.ReactElement {
  return (
    <Box flexDirection="column" paddingX={1}>
      {/* 分隔线 */}
      <Box>
        <Text color="gray">
          ─────────────────────────────────────────────────────────────
        </Text>
      </Box>
      
      {/* 状态栏主体 — 左右两端对齐 */}
      <Box justifyContent="space-between">
        {/* 左侧：统计信息 */}
        <Box>
          <Text color="cyan" bold>
            {" "}Tracking: {watchCount} coin{watchCount !== 1 ? "s" : ""}
          </Text>
          {lastUpdated && (
            <Text color="gray"> | Updated: {formatTime(lastUpdated)}</Text>
          )}
          <Text color="gray"> | Refresh: 5s</Text>
        </Box>
        
        {/* 右侧：根据模式切换提示 */}
        <Box>
          {inputMode ? (
            <Text color="yellow">Type coin symbol...</Text>
          ) : (
            <Box>
              <Text color="gray">[</Text>
              <Text color="cyan">$sym</Text>
              <Text color="gray">] add </Text>
              <Text color="gray">[</Text>
              <Text color="cyan">d</Text>
              <Text color="gray">] delete </Text>
              <Text color="gray">[</Text>
              <Text color="cyan">r</Text>
              <Text color="gray">] refresh </Text>
              <Text color="gray">[</Text>
              <Text color="cyan">q</Text>
              <Text color="gray">] quit </Text>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}`}
        highlights={[8, 25, 40, 41]}
      />

      <Callout type="info" title="justifyContent: space-between">
        <p>
          <code className="inline-code">justifyContent=&quot;space-between&quot;</code>{" "}
          让左侧信息和右侧快捷键提示分居两端 — 
          和 CSS Flexbox 的用法完全一样。在终端中，
          这意味着左边内容靠左，右边内容靠右，中间自动填充空格。
        </p>
      </Callout>

      <h2>4. PriceCard — The Star Component / 核心组件</h2>
      <p>
        PriceCard 是最复杂的组件，处理<strong>三种不同的渲染状态</strong>
        并组合了多种 Ink 特性：
      </p>

      <h3>Three Render States / 三种渲染状态</h3>
      <CodeBlock
        filename="src/components/PriceCard.tsx"
        language="tsx"
        code={`export default function PriceCard({
  data, selected = false,
}: PriceCardProps): React.ReactElement {
  const { coin, ticker, klines, loading, error } = data;

  // ── State 1: Error 错误状态 ──
  if (error) {
    return (
      <Box borderStyle="round" borderColor="red"
           paddingX={1} paddingY={0} flexDirection="column" width={62}>
        <Text color="red" bold>
          {coin.emoji} {coin.name} ({coin.base})
        </Text>
        <Text color="red" dimColor>Error: {error}</Text>
      </Box>
    );
  }

  // ── State 2: Loading 加载中 ──
  if (loading && !ticker) {
    return (
      <Box borderStyle="round" borderColor="gray"
           paddingX={1} paddingY={0} flexDirection="column" width={62}>
        <Text color="yellow" bold>
          {coin.emoji} {coin.name} ({coin.base})
        </Text>
        <Text color="gray">Loading...</Text>
      </Box>
    );
  }

  // ── Safety check ──
  if (!ticker) return <Box />;

  // ── State 3: Normal 正常展示 ──
  // ... (see below)
}`}
        highlights={[7, 21, 33]}
      />

      <h3>Normal State — Rich Layout / 正常状态的丰富布局</h3>
      <CodeBlock
        filename="src/components/PriceCard.tsx (continued)"
        language="tsx"
        code={`  const pctChange = formatPercent(ticker.priceChangePercent);
  const priceColor = pctChange.positive ? "green" : "red";
  const borderColor = selected ? "cyan" : pctChange.positive ? "green" : "red";

  return (
    <Box borderStyle="round" borderColor={borderColor}
         paddingX={1} paddingY={0} flexDirection="column" width={62}>
      
      {/* Row 1: 名称 + 价格 */}
      <Box justifyContent="space-between">
        <Box>
          <Text color="yellow" bold>{coin.emoji} </Text>
          <Text bold color="white">{coin.name}</Text>
          <Text color="gray"> {coin.base}</Text>
        </Box>
        <Box>
          <Text color={priceColor} bold>{formatUSD(ticker.lastPrice)}</Text>
          {loading ? <Text color="gray"> *</Text> : null}
        </Box>
      </Box>

      {/* Row 2: 涨跌幅 + 成交额 */}
      <Box justifyContent="space-between">
        <Box>
          <Text color={pctChange.positive ? "green" : "red"}>
            {pctChange.positive ? "▲" : "▼"} {pctChange.text}
          </Text>
          <Text color="gray">
            {" "}({ticker.priceChange.startsWith("-") ? "" : "+"}
            {formatUSD(ticker.priceChange)})
          </Text>
        </Box>
        <Text color="gray">Vol: $\{formatVolume(ticker.quoteVolume)}</Text>
      </Box>

      {/* Row 3: 24h 最高/最低 */}
      <Box>
        <Text color="gray">24h </Text>
        <Text color="green">H: {formatUSD(ticker.highPrice)}</Text>
        <Text color="gray"> | </Text>
        <Text color="red">L: {formatUSD(ticker.lowPrice)}</Text>
      </Box>

      {/* Row 4: Sparkline 迷你图 */}
      <Box marginTop={0}>
        <Text color="gray">24h: </Text>
        <Sparkline klines={klines} width={50} />
      </Box>
    </Box>
  );`}
        highlights={[3, 6, 10, 18, 27, 47]}
      />

      <Callout type="pattern" title="Pattern: Multi-State Component 多状态组件">
        <p>
          PriceCard 展示了一个经典的 React 模式：<strong>基于数据状态返回不同的 UI</strong>。
          使用 early return（提前返回）处理 error 和 loading 状态，
          最后处理「正常」状态的复杂布局。这让代码读起来非常清晰。
        </p>
      </Callout>

      <h3>Ink-Specific Features / Ink 特有特性</h3>
      <ul>
        <li>
          <code className="inline-code">borderStyle=&quot;round&quot;</code> — 使用圆角边框绘制卡片（Unicode 圆角字符）
        </li>
        <li>
          <code className="inline-code">borderColor={`{borderColor}`}</code> — 动态边框颜色：选中为 cyan，涨为 green，跌为 red
        </li>
        <li>
          <code className="inline-code">width={`{62}`}</code> — 固定宽度（以终端列数为单位）
        </li>
        <li>
          <code className="inline-code">dimColor</code> — 降低文字亮度（终端 dim 属性）
        </li>
        <li>
          Unicode 符号 <code className="inline-code">▲</code>/<code className="inline-code">▼</code> — 用作涨跌指示箭头
        </li>
      </ul>

      <h2>Component Composition / 组件组合关系</h2>
      <CodeBlock
        language="text"
        code={`App
├── Header         — 纯静态 ASCII Logo
├── {flash msg}    — 内联条件渲染（非组件）
├── {input bar}    — 内联条件渲染（非组件）
├── PriceCard[]    — 列表渲染（.map + key）
│   └── Sparkline  — 嵌套在 PriceCard 内部
└── StatusBar      — Props 驱动的状态栏

数据流向: App state → props → PriceCard → Sparkline
                                        → StatusBar`}
      />

      <Callout type="tip" title="Key Takeaway 关键收获">
        <p>
          Ink 组件的设计模式和 Web React 完全一致：Props 传递数据、
          条件渲染、列表渲染、组件组合。唯一不同的是布局原语
          （<code className="inline-code">Box</code> 代替{" "}
          <code className="inline-code">div</code>，
          <code className="inline-code">Text</code> 代替{" "}
          <code className="inline-code">span</code>）
          和样式方式（props 代替 CSS）。
        </p>
      </Callout>
    </ChapterLayout>
  );
}
