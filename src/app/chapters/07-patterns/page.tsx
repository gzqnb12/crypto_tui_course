import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter07() {
  return (
    <ChapterLayout
      chapterNum="07"
      title="Advanced Patterns"
      subtitle="高级模式与架构总结 — 从项目中提炼的最佳实践"
    >
      <h2>Overview / 概览</h2>
      <p>
        本章提炼了 CRYPTO-TUI 项目中的 8 个架构模式和设计模式。
        这些模式不仅适用于 Ink TUI，也适用于任何 React 应用。
      </p>

      <h2>Pattern 1: Ref-Backed Latest Value / Ref 同步最新值</h2>
      <Callout type="pattern" title="解决闭包陈旧问题">
        <p>
          当 setInterval 或异步回调捕获了旧的 state 时，
          通过 useRef 桥接最新值。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`// 问题场景：
const [watchlist, setWatchlist] = useState(new Map());

// ❌ 错误：setInterval 的回调捕获了旧的 watchlist
useEffect(() => {
  const timer = setInterval(() => {
    console.log(watchlist.size); // 永远是 0（初始值）
  }, 1000);
  return () => clearInterval(timer);
}, []); // 空依赖 = 回调永远引用初始值

// ✅ 正确：通过 Ref 桥接
const watchlistRef = useRef(watchlist);
watchlistRef.current = watchlist;  // 每次渲染同步

useEffect(() => {
  const timer = setInterval(() => {
    console.log(watchlistRef.current.size); // 总是最新值
  }, 1000);
  return () => clearInterval(timer);
}, []);`}
        highlights={[7, 14, 15, 19]}
      />

      <p>
        这个模式在项目中被广泛使用——addCoin 检查重复、removeCoin 获取当前选中、
        导航计算边界值都通过 <code className="inline-code">watchlistRef.current</code> 访问。
      </p>

      <h2>Pattern 2: Per-Item Timer Management / 逐项定时器管理</h2>
      <Callout type="pattern" title="细粒度的资源管理">
        <p>
          每个币种拥有独立的 setInterval 定时器，存储在{" "}
          <code className="inline-code">Map&lt;string, Timer&gt;</code> 中。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`// 定时器映射
const timersRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

// 添加币种时 → 启动独立定时器
const addCoin = (coin: CoinInfo) => {
  fetchCoinData(coin);  // 立即获取
  const timer = setInterval(() => fetchCoinData(coin), 5000);
  timersRef.current.set(coin.base, timer);  // 存储
};

// 删除币种时 → 只清除该币的定时器
const removeCoin = () => {
  const timer = timersRef.current.get(key);
  if (timer) {
    clearInterval(timer);
    timersRef.current.delete(key);  // 从 Map 中移除
  }
};

// 卸载时 → 清除所有
useEffect(() => {
  return () => {
    for (const timer of timersRef.current.values()) {
      clearInterval(timer);
    }
  };
}, []);`}
        highlights={[7, 8, 14, 15, 16, 22, 23, 24]}
      />

      <p>
        对比「单个全局定时器」的方案：如果只有一个 setInterval 管理所有币种，
        那删除一个币种不需要停止任何东西，但添加/删除的时机可能导致数据不同步。
        独立定时器让每个币种的生命周期完全自主。
      </p>

      <h2>Pattern 3: Optimistic UI / 乐观更新</h2>
      <Callout type="pattern" title="先展示骨架，后填充数据">
        <p>
          添加币种时立即插入一个 <code className="inline-code">loading: true</code> 的占位项，
          让用户「看到」他的操作立即生效了。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`const addCoin = (coin: CoinInfo) => {
  // Step 1: 乐观插入 — UI 立即响应
  setWatchlist((prev) => {
    const next = new Map(prev);
    next.set(coin.base, {
      coin,
      ticker: null,     // 还没有数据
      klines: [],
      loading: true,    // 但标记为加载中
      error: null,
      lastUpdated: null,
    });
    return next;
  });

  // Step 2: 后台获取 — 成功时自动更新 UI
  fetchCoinData(coin);
};

// PriceCard 组件处理 loading 状态:
if (loading && !ticker) {
  return (
    <Box borderStyle="round" borderColor="gray">
      <Text>Loading...</Text>   {/* ← 用户立即看到这个 */}
    </Box>
  );
}`}
        highlights={[3, 9, 17, 21]}
      />

      <h2>Pattern 4: Flash Message System / 闪烁消息系统</h2>
      <Callout type="pattern" title="即时反馈 + 自动清除">
        <p>
          操作反馈消息在 3 秒后自动消失，不需要用户手动关闭。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`const [message, setMessage] = useState<{text: string; color: string} | null>(null);
const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

const showMessage = useCallback((text: string, color: string = "yellow") => {
  setMessage({ text, color });
  
  // 关键：先清除上一个定时器
  if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
  
  // 3 秒后清除消息
  messageTimerRef.current = setTimeout(() => setMessage(null), 3000);
}, []);

// 使用场景:
showMessage("Added ₿ Bitcoin (BTC)", "green");    // 绿色成功消息
showMessage("BTC is already in watchlist", "yellow"); // 黄色警告
showMessage("Unknown coin: xyz", "red");           // 红色错误

// 渲染:
{message && (
  <Box paddingX={2}>
    <Text color={message.color}>{message.text}</Text>
  </Box>
)}`}
        highlights={[8, 11]}
      />

      <Callout type="warning" title="为什么要清除上一个定时器？">
        <p>
          如果用户快速连续触发两条消息，第一条消息的 3 秒定时器可能会
          「提前清除」第二条消息。通过先 clearTimeout 再 setTimeout，
          确保每条新消息都有完整的 3 秒显示时间。
        </p>
      </Callout>

      <h2>Pattern 5: Two-Mode Input / 双模式输入</h2>
      <Callout type="pattern" title="Vim-Inspired Modal UI">
        <p>
          Normal 模式下键盘用于导航和操作，Input 模式下键盘用于文本输入。
          用一个 boolean 状态切换整个键盘行为。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`const [inputMode, setInputMode] = useState(false);
const [inputBuffer, setInputBuffer] = useState("");

useInput((input, key) => {
  if (inputMode) {
    // INPUT MODE: 所有按键用于文本编辑
    if (key.return) { /* 确认 */ }
    if (key.escape) { /* 取消 */ }
    if (key.backspace) { /* 删除 */ }
    if (input) { /* 追加字符 */ }
    return;  // ⭐ 关键：return 阻止进入 Normal mode 逻辑
  }
  
  // NORMAL MODE: 按键映射到操作
  if (input === "q") { exit(); }
  if (input === "$") { setInputMode(true); }
  if (input === "j") { moveDown(); }
  // ...
});`}
        highlights={[5, 11, 14]}
      />

      <p>
        这种模式的关键在于 <code className="inline-code">inputMode</code>{" "}
        分支结尾的 <code className="inline-code">return</code> —— 
        它确保在输入模式下，按键不会「穿透」到 Normal mode 的处理逻辑中。
      </p>

      <h2>Pattern 6: Graceful Error Isolation / 优雅的错误隔离</h2>
      <Callout type="pattern" title="单个错误不影响全局">
        <p>
          每个币种独立处理错误，一个请求失败不会影响其他币种的数据展示。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`const fetchCoinData = async (coin: CoinInfo) => {
  try {
    const [ticker, klines] = await Promise.all([...]);
    // 成功: 更新该币种数据
    setWatchlist((prev) => {
      const next = new Map(prev);
      next.set(coin.base, { coin, ticker, klines, loading: false, error: null, ... });
      return next;
    });
  } catch (err: any) {
    // 失败: 只标记该币种为错误，保留旧数据
    setWatchlist((prev) => {
      const next = new Map(prev);
      const existing = next.get(coin.base);
      next.set(coin.base, {
        coin,
        ticker: existing?.ticker ?? null,   // 保留旧数据
        klines: existing?.klines ?? [],
        loading: false,
        error: err.message,                 // 标记错误
        lastUpdated: existing?.lastUpdated ?? null,
      });
      return next;
    });
  }
};`}
        highlights={[14, 17, 18, 20]}
      />

      <h2>Pattern 7: Cascading Resolution / 级联解析</h2>
      <CodeBlock
        language="text"
        code={`用户输入 → 清洁化 → 精确匹配 → 宽松匹配 → Fallback

"$btc"    → "btc"   → COINS["btc"]  ✓ (直接匹配)
"BTC"     → "btc"   → COINS["btc"]  ✓ (直接匹配)
"BTCUSDT" → "btcusdt" → 遍历 coin.symbol ✓ (交易对匹配)
"xyz"     → "xyz"   → × → × → { symbol: "XYZUSDT", ... }  (fallback 构造)`}
      />

      <h2>Pattern 8: Functional State Updates / 函数式状态更新</h2>
      <Callout type="pattern" title="避免并发更新竞态">
        <p>
          在所有涉及 Map 更新的地方，始终使用{" "}
          <code className="inline-code">setState(prev =&gt; ...)</code>{" "}
          函数式更新。
        </p>
      </Callout>

      <CodeBlock
        language="tsx"
        code={`// ❌ 危险：直接使用当前值
setWatchlist(new Map([...watchlist, [coin.base, data]]));
// 如果两个异步操作同时完成，第二个会覆盖第一个的结果

// ✅ 安全：基于 prev 计算新值
setWatchlist((prev) => {
  const next = new Map(prev);
  next.set(coin.base, data);
  return next;
});
// React 保证 prev 总是最新值，即使有并发更新`}
        highlights={[2, 7]}
      />

      <h2>Architecture Summary / 架构总结</h2>
      <CodeBlock
        language="text"
        code={`┌─────────────────────────────────────────────────────────┐
│                    CRYPTO-TUI 架构                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Entry Layer     index.tsx                              │
│  (入口层)        ├─ initBestEndpoint()  [Pre-boot]      │
│                  ├─ render(<App />)     [Boot]          │
│                  └─ waitUntilExit()     [Lifecycle]     │
│                                                         │
│  App Layer       app.tsx                                │
│  (应用层)        ├─ State:  5x useState                 │
│                  ├─ Refs:   3x useRef                   │
│                  ├─ Callbacks: 4x useCallback            │
│                  ├─ Input:  useInput (2-mode)            │
│                  ├─ Effects: 2x useEffect               │
│                  └─ Render: JSX composition              │
│                                                         │
│  Component Layer  components/                           │
│  (组件层)         ├─ Header      (static)               │
│                   ├─ PriceCard   (multi-state)          │
│                   ├─ Sparkline   (data transform)       │
│                   └─ StatusBar   (conditional)          │
│                                                         │
│  Hook Layer      hooks/                                 │
│  (Hook 层)       ├─ useBinancePrice  (single coin)     │
│                  └─ useWatchlist     (multi coin)       │
│                                                         │
│  Utility Layer   utils/                                 │
│  (工具层)        ├─ api.ts    (network + failover)     │
│                  ├─ coins.ts  (registry + resolver)    │
│                  └─ format.ts (display formatting)     │
│                                                         │
│  External        Binance Public API                     │
│  (外部依赖)      (no API key required)                  │
│                                                         │
└─────────────────────────────────────────────────────────┘

  数据流: Binance → api.ts → fetchCoinData → watchlist Map → PriceCard
  输入流: Keyboard → useInput → state update → re-render`}
      />

      <h2>What&apos;s Next? / 接下来</h2>
      <p>
        恭喜你完成了整个课程！现在你已经掌握了 Ink + React TUI 开发的核心知识。
        以下是一些可以继续探索的方向：
      </p>

      <ul>
        <li><strong>自己动手</strong> — 克隆 CRYPTO-TUI 项目，尝试添加新功能（排序、收藏、告警）</li>
        <li><strong>深入 Ink</strong> — 探索 Ink 的其他组件：<code className="inline-code">ink-text-input</code>、<code className="inline-code">ink-select-input</code>、<code className="inline-code">ink-spinner</code></li>
        <li><strong>学习 Pastel</strong> — Ink 的框架层，提供路由和 CLI 参数解析</li>
        <li><strong>研究 Claude Code</strong> — CRYPTO-TUI 的灵感来源，是一个更复杂的 Ink + React 应用</li>
        <li><strong>构建自己的 TUI</strong> — 用 Ink + React 构建一个你自己的终端工具</li>
      </ul>

      <Callout type="tip" title="Final Thought 最后的思考">
        <p>
          Ink 最大的价值不是「在终端里画 UI」，而是证明了 React 的思想可以跨越平台边界。
          声明式 UI、组件组合、Hooks、状态管理 —— 这些概念在浏览器、移动端和终端中同样适用。
          掌握了这些核心思想，你就可以在任何平台上高效地构建用户界面。
        </p>
      </Callout>
    </ChapterLayout>
  );
}
