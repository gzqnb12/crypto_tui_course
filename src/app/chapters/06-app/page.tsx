import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter06() {
  return (
    <ChapterLayout
      chapterNum="06"
      title="App Architecture"
      subtitle="主应用组件 — 状态管理、键盘交互与生命周期"
    >
      <h2>Overview / 概览</h2>
      <p>
        <code className="inline-code">app.tsx</code> 是整个应用的心脏，
        325 行代码中包含了状态管理、键盘处理、数据获取和 UI 渲染。
        让我们逐层解剖它的架构。
      </p>

      <CodeBlock
        language="text"
        code={`App Component 架构分层:

1. State Layer    → 5 个 useState（状态层）
2. Ref Layer      → 3 个 useRef（引用层）  
3. Callback Layer → 4 个 useCallback（回调层）
4. Input Layer    → 1 个 useInput（键盘层）
5. Effect Layer   → 2 个 useEffect（副作用层）
6. Render Layer   → JSX 渲染树（渲染层）`}
      />

      <h2>Layer 1: State / 状态层</h2>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`export default function App(): React.ReactElement {
  const { exit } = useApp();  // Ink 提供的退出函数

  // ── State ──
  const [watchlist, setWatchlist] = useState<Map<string, CoinPriceData>>(
    new Map()
  );
  const [inputBuffer, setInputBuffer] = useState("");   // 输入缓冲区
  const [inputMode, setInputMode] = useState(false);    // 是否在输入模式
  const [message, setMessage] = useState<{              // 闪烁消息
    text: string;
    color: string;
  } | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0); // 当前选中索引`}
        highlights={[2, 5, 8, 9, 10, 14]}
      />

      <Callout type="info" title="useApp() — Ink 特有的 Hook">
        <p>
          <code className="inline-code">useApp()</code> 是 Ink 提供的 Hook，
          返回 <code className="inline-code">{`{ exit }`}</code> 函数。
          调用 <code className="inline-code">exit()</code> 会优雅地关闭终端 UI，
          并让入口文件中的 <code className="inline-code">waitUntilExit()</code> resolve。
          这是 Ink TUI 中唯一的「退出机制」。
        </p>
      </Callout>

      <h3>Why Map? / 为什么用 Map？</h3>
      <p>
        watchlist 使用{" "}
        <code className="inline-code">Map&lt;string, CoinPriceData&gt;</code>{" "}
        而不是普通对象或数组：
      </p>
      <ul>
        <li><strong>O(1) 查找</strong> — 检查币种是否已存在</li>
        <li><strong>保持插入顺序</strong> — Map 保证迭代顺序</li>
        <li><strong>方便增删</strong> — <code className="inline-code">set()</code> / <code className="inline-code">delete()</code> 语义清晰</li>
      </ul>

      <h2>Layer 2: Refs / 引用层</h2>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`// ── Refs ──
// 1. 定时器映射：每个币种一个独立的 setInterval
const timersRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
  new Map()
);

// 2. 消息定时器：闪烁消息的 setTimeout ID  
const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

// 3. ⭐ 最新 watchlist 引用 — 解决闭包陈旧问题
const watchlistRef = useRef(watchlist);
watchlistRef.current = watchlist;  // 每次渲染都更新`}
        highlights={[3, 8, 11, 12]}
      />

      <Callout type="warning" title="Stale Closure Problem / 闭包陈旧问题">
        <p>
          <code className="inline-code">watchlistRef</code> 解决了 React 中一个经典的问题：
          <strong>回调函数捕获了旧的 state 值</strong>。
          当 setInterval 的回调在创建时捕获了 watchlist 的初始值，
          后续的更新不会自动反映到回调中。通过每次渲染更新{" "}
          <code className="inline-code">watchlistRef.current</code>，
          回调可以通过 ref 访问到最新值。这是 React 中处理定时器和异步操作的标准模式。
        </p>
      </Callout>

      <h2>Layer 3: Callbacks / 回调层</h2>

      <h3>showMessage — Flash Messages / 闪烁消息</h3>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`/** 显示一条 3 秒后自动消失的消息 */
const showMessage = useCallback((text: string, color: string = "yellow") => {
  setMessage({ text, color });
  // 清除之前的定时器（避免消息被提前清除）
  if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
  // 3 秒后清除消息
  messageTimerRef.current = setTimeout(() => setMessage(null), 3000);
}, []);`}
        highlights={[5, 7]}
      />

      <h3>fetchCoinData — Data Fetching / 数据获取</h3>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`const fetchCoinData = useCallback(async (coin: CoinInfo) => {
  try {
    // 并行请求行情和K线数据
    const [ticker, klines] = await Promise.all([
      get24hTicker(coin.symbol),
      getKlines(coin.symbol, "1h", 24),
    ]);
    // 函数式更新 — 基于前一个状态创建新 Map
    setWatchlist((prev) => {
      const next = new Map(prev);
      next.set(coin.base, {
        coin, ticker, klines,
        loading: false, error: null, lastUpdated: new Date(),
      });
      return next;
    });
  } catch (err: any) {
    // 出错时保留旧数据，只更新错误信息
    setWatchlist((prev) => {
      const next = new Map(prev);
      const existing = next.get(coin.base);
      next.set(coin.base, {
        coin,
        ticker: existing?.ticker ?? null,     // ⭐ 保留旧数据
        klines: existing?.klines ?? [],
        loading: false,
        error: err.message,
        lastUpdated: existing?.lastUpdated ?? null,
      });
      return next;
    });
  }
}, []);`}
        highlights={[4, 9, 24]}
      />

      <Callout type="pattern" title="Pattern: Functional State Update 函数式状态更新">
        <p>
          <code className="inline-code">setWatchlist(prev =&gt; ...)</code>{" "}
          使用函数式更新，确保基于<strong>最新状态</strong>计算新值。
          这在异步操作中特别重要——如果两个并行请求同时完成，
          直接用 <code className="inline-code">setWatchlist(newValue)</code>{" "}
          会导致后一个覆盖前一个。
        </p>
      </Callout>

      <h3>addCoin — Optimistic Insert / 乐观插入</h3>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`const addCoin = useCallback((coin: CoinInfo) => {
  // 通过 ref 检查（避免闭包陈旧）
  if (watchlistRef.current.has(coin.base)) {
    showMessage(\`\${coin.base} is already in watchlist\`, "yellow");
    return;
  }

  // Step 1: 乐观插入 — 立即在 UI 中显示 loading 卡片
  setWatchlist((prev) => {
    const next = new Map(prev);
    next.set(coin.base, {
      coin, ticker: null, klines: [],
      loading: true, error: null, lastUpdated: null,
    });
    return next;
  });

  // Step 2: 后台获取真实数据
  fetchCoinData(coin);
  
  // Step 3: 启动独立的轮询定时器
  const timer = setInterval(() => fetchCoinData(coin), REFRESH_INTERVAL);
  timersRef.current.set(coin.base, timer);

  showMessage(\`Added \${coin.emoji} \${coin.name} (\${coin.base})\`, "green");
}, [fetchCoinData, showMessage]);`}
        highlights={[3, 9, 19, 22]}
      />

      <Callout type="pattern" title="Pattern: Optimistic UI 乐观更新">
        <p>
          用户添加币种后<strong>立即</strong>看到一个 loading 卡片（乐观插入），
          然后数据在后台获取。这让应用感觉非常响应灵敏。
          如果获取失败，卡片会自动切换到错误状态。
        </p>
      </Callout>

      <h2>Layer 4: Keyboard Input / 键盘输入层</h2>
      <p>
        这是 Ink TUI 最独特的部分 —— 使用{" "}
        <code className="inline-code">useInput</code> Hook 实现 Vim 风格的双模式键盘交互。
      </p>

      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`useInput((input, key) => {
  // ══════════════════════════════════════
  // INPUT MODE — 输入模式（类似 Vim 的 Insert 模式）
  // ══════════════════════════════════════
  if (inputMode) {
    if (key.return) {        // Enter: 确认输入
      const raw = inputBuffer.trim();
      if (raw) {
        const coin = resolveCoin(raw);
        if (coin) addCoin(coin);
        else showMessage(\`Unknown coin: \${raw}\`, "red");
      }
      setInputBuffer("");
      setInputMode(false);
      return;
    }
    if (key.escape) {        // Esc: 取消输入
      setInputBuffer("");
      setInputMode(false);
      return;
    }
    if (key.backspace || key.delete) {  // 退格：删除字符
      setInputBuffer((prev) => prev.slice(0, -1));
      return;
    }
    // 其他可打印字符：追加到缓冲区
    if (input && !key.ctrl && !key.meta) {
      setInputBuffer((prev) => prev + input);
    }
    return;
  }

  // ══════════════════════════════════════
  // NORMAL MODE — 普通模式（类似 Vim 的 Normal 模式）
  // ══════════════════════════════════════
  
  // 退出
  if (input === "q" || (key.ctrl && input === "c")) {
    for (const timer of timersRef.current.values()) clearInterval(timer);
    exit();
    return;
  }

  // 进入输入模式
  if (input === "$" || input === "a" || key.return) {
    setInputMode(true);
    setInputBuffer(input === "$" ? "$" : "");
    return;
  }

  // 删除选中的币种
  if (input === "d" || key.delete) { removeCoin(); return; }

  // 刷新所有
  if (input === "r") { refreshAll(); return; }

  // 导航
  if (key.upArrow || input === "k") {
    setSelectedIndex((prev) => Math.max(0, prev - 1));
    return;
  }
  if (key.downArrow || input === "j") {
    setSelectedIndex((prev) =>
      Math.min(watchlistRef.current.size - 1, prev + 1)
    );
    return;
  }
});`}
        highlights={[5, 6, 17, 36, 44, 51]}
      />

      <Callout type="info" title="useInput API">
        <p>
          <code className="inline-code">useInput((input, key) =&gt; {`{...}`})</code>{" "}
          的回调接收两个参数：
          <code className="inline-code">input</code>（字符串，如 &quot;q&quot;, &quot;a&quot;, &quot;$&quot;）和{" "}
          <code className="inline-code">key</code>（对象，包含{" "}
          <code className="inline-code">return</code>,{" "}
          <code className="inline-code">escape</code>,{" "}
          <code className="inline-code">upArrow</code>,{" "}
          <code className="inline-code">ctrl</code> 等布尔属性）。
        </p>
      </Callout>

      <h3>Two-Mode Keyboard Diagram / 双模式键盘图</h3>
      <CodeBlock
        language="text"
        code={`┌─────────── NORMAL MODE ────────────┐
│                                     │
│  q / Ctrl+C  →  退出                │
│  $ / a / ↵   →  进入 INPUT MODE     │
│  d / Del     →  删除选中币种         │
│  r           →  刷新所有             │
│  j / ↓       →  向下导航             │
│  k / ↑       →  向上导航             │
│                                     │
└──────────────┬──────────────────────┘
               │ $ / a / Enter
               ▼
┌─────────── INPUT MODE ─────────────┐
│                                     │
│  [printable]  →  追加到 inputBuffer  │
│  Backspace    →  删除最后一个字符     │
│  Enter        →  确认 → resolveCoin  │
│  Escape       →  取消 → 回到 NORMAL  │
│                                     │
└─────────────────────────────────────┘`}
      />

      <h2>Layer 5: Effects / 副作用层</h2>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`// ── Effect 1: 加载默认币种 ──
useEffect(() => {
  const defaults = getPopularCoins().slice(0, 3); // BTC, ETH, SOL
  for (const coin of defaults) {
    // 内联添加（而非调用 addCoin）以避免首次挂载的闭包问题
    setWatchlist((prev) => {
      const next = new Map(prev);
      next.set(coin.base, {
        coin, ticker: null, klines: [],
        loading: true, error: null, lastUpdated: null,
      });
      return next;
    });
    fetchCoinData(coin);
    const timer = setInterval(() => fetchCoinData(coin), REFRESH_INTERVAL);
    timersRef.current.set(coin.base, timer);
  }
}, []);  // 空依赖 = 只在挂载时执行一次

// ── Effect 2: 清理所有定时器 ──
useEffect(() => {
  return () => {
    for (const timer of timersRef.current.values()) {
      clearInterval(timer);
    }
  };
}, []);  // 空依赖 = 清理函数只在卸载时执行`}
        highlights={[2, 3, 18, 21, 22]}
      />

      <Callout type="warning" title="为什么不直接调用 addCoin？">
        <p>
          在 useEffect 中内联实现逻辑而不是调用{" "}
          <code className="inline-code">addCoin</code>，
          是因为首次渲染时 <code className="inline-code">addCoin</code>{" "}
          的闭包可能还没有正确的依赖值。虽然有些冗余，但更安全。
          这是处理 React 闭包的一种防御性编程方式。
        </p>
      </Callout>

      <h2>Layer 6: Render / 渲染层</h2>
      <CodeBlock
        filename="src/app.tsx"
        language="tsx"
        code={`const entries = Array.from(watchlist.entries());

return (
  <Box flexDirection="column">
    <Header />

    {/* 闪烁消息 — 3秒自动消失 */}
    {message && (
      <Box paddingX={2}>
        <Text color={message.color as any}>{message.text}</Text>
      </Box>
    )}

    {/* 输入栏 — 仅在输入模式显示 */}
    {inputMode && (
      <Box paddingX={2}>
        <Text color="cyan" bold>{"> "}</Text>
        <Text color="white">{inputBuffer}</Text>
        <Text color="gray">|</Text>
        <Text color="gray" dimColor>
          {" "}type coin (e.g. $btc) then Enter
        </Text>
      </Box>
    )}

    {/* 价格卡片列表 */}
    {entries.length === 0 ? (
      <Box paddingX={2} paddingY={1}>
        <Text color="gray">No coins tracked. Press $ or a to add.</Text>
      </Box>
    ) : (
      <Box flexDirection="column" paddingX={1}>
        {entries.map(([key, data], idx) => (
          <PriceCard key={key} data={data} selected={idx === selectedIndex} />
        ))}
      </Box>
    )}

    <StatusBar
      watchCount={watchlist.size}
      lastUpdated={latestUpdate}
      inputMode={inputMode}
    />
  </Box>
);`}
        highlights={[4, 8, 15, 33, 34, 38]}
      />

      <Callout type="tip" title="Key Takeaway 关键收获">
        <p>
          App 组件是一个「巨型组件」，将所有逻辑集中管理。
          这种模式在小型应用中很常见——当应用足够复杂时，
          可以考虑将状态管理提取到 Context 或外部状态库中。
          但对于这个 TUI 应用，集中管理反而让代码更容易理解。
        </p>
      </Callout>
    </ChapterLayout>
  );
}
