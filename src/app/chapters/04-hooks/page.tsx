import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter04() {
  return (
    <ChapterLayout
      chapterNum="04"
      title="Custom Hooks"
      subtitle="自定义 React Hooks — 数据获取的 React 抽象"
    >
      <h2>Overview / 概览</h2>
      <p>
        <code className="inline-code">hooks/useBinancePrice.ts</code> 文件包含两个自定义 Hook
        和一个核心接口。这些 Hook 展示了如何将「轮询数据获取」封装为可复用的 React 抽象。
      </p>

      <Callout type="info" title="有趣的事实 / Fun Fact">
        <p>
          主 App 组件实际上<strong>没有使用</strong>这些 Hook（它实现了自己的内联轮询逻辑以获得更精细的控制）。
          但这些 Hook 导出了核心的{" "}
          <code className="inline-code">CoinPriceData</code> 接口，
          并作为可复用的抽象存在——它们展示了 Hook 设计的最佳实践。
        </p>
      </Callout>

      <h2>CoinPriceData Interface / 核心数据接口</h2>
      <p>
        这是整个应用的「数据契约」，从 API 层到 UI 层都使用这个接口：
      </p>
      <CodeBlock
        filename="src/hooks/useBinancePrice.ts"
        language="typescript"
        code={`export interface CoinPriceData {
  coin: CoinInfo;            // 币种元信息（名称、符号、emoji）
  ticker: Ticker24h | null;  // 24h 行情数据（可能尚未加载）
  klines: Kline[];           // K 线数据（用于 Sparkline 图表）
  loading: boolean;          // 是否正在加载
  error: string | null;      // 错误信息（null 表示无错误）
  lastUpdated: Date | null;  // 最后更新时间
}`}
        highlights={[4, 5, 6]}
      />

      <Callout type="pattern" title="Pattern: Async State Shape 异步状态形状">
        <p>
          <code className="inline-code">loading + error + data</code> 三元组是 React 中处理异步数据的标准模式。
          这个接口完整地表达了数据的所有可能状态：加载中、成功、失败。
          加上 <code className="inline-code">lastUpdated</code> 还支持「过期但可用」的状态（显示旧数据同时后台刷新）。
        </p>
      </Callout>

      <h2>useBinancePrice — Single Coin Hook / 单币种 Hook</h2>
      <p>
        这个 Hook 封装了「获取单个币种数据并定时轮询」的完整逻辑：
      </p>

      <CodeBlock
        filename="src/hooks/useBinancePrice.ts"
        language="typescript"
        code={`export function useBinancePrice(
  coin: CoinInfo | null,      // 传 null 可以「禁用」这个 Hook
  intervalMs: number = 5000   // 轮询间隔，默认 5 秒
): CoinPriceData {
  // ── 五个独立的状态 ──
  const [ticker, setTicker] = useState<Ticker24h | null>(null);
  const [klines, setKlines] = useState<Kline[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // ── Ref 保存定时器（不触发重渲染） ──
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 数据获取函数（用 useCallback 避免重建） ──
  const fetchData = useCallback(async () => {
    if (!coin) return;
    setLoading(true);
    setError(null);
    try {
      const [tickerData, klinesData] = await Promise.all([
        get24hTicker(coin.symbol),
        getKlines(coin.symbol, "1h", 24),
      ]);
      setTicker(tickerData);
      setKlines(klinesData);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [coin?.symbol]);  // ⭐ 只在币种变化时重建

  // ── 副作用：立即获取 + 启动轮询 ──
  useEffect(() => {
    if (!coin) {
      setTicker(null);
      setKlines([]);
      setError(null);
      return;
    }

    fetchData();  // 立即获取一次
    timerRef.current = setInterval(fetchData, intervalMs);  // 启动轮询
    
    return () => {  // 清理函数：停止轮询
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [coin?.symbol, intervalMs, fetchData]);

  // ── 返回统一的数据结构 ──
  return {
    coin: coin || { symbol: "", name: "", base: "", emoji: "" },
    ticker, klines, loading, error, lastUpdated,
  };
}`}
        highlights={[6, 7, 8, 9, 10, 17, 33, 36, 44, 45, 47]}
      />

      <h3>Hook Anatomy / Hook 解剖</h3>
      <p>让我们逐层分析这个 Hook 的设计：</p>

      <div className="overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-card-border">
              <th className="text-left py-3 px-4 text-accent font-semibold">Layer 层</th>
              <th className="text-left py-3 px-4 text-accent-green font-semibold">React API</th>
              <th className="text-left py-3 px-4 text-accent-purple font-semibold">Purpose 目的</th>
            </tr>
          </thead>
          <tbody className="text-gray-300">
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">State 状态</td>
              <td className="py-3 px-4"><code className="inline-code">useState</code> x5</td>
              <td className="py-3 px-4">存储 ticker、klines、loading、error、lastUpdated</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Ref 引用</td>
              <td className="py-3 px-4"><code className="inline-code">useRef</code></td>
              <td className="py-3 px-4">存储定时器 ID（不触发重渲染）</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Callback 回调</td>
              <td className="py-3 px-4"><code className="inline-code">useCallback</code></td>
              <td className="py-3 px-4">稳定的获取函数引用（避免无限循环）</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Effect 副作用</td>
              <td className="py-3 px-4"><code className="inline-code">useEffect</code></td>
              <td className="py-3 px-4">启动/停止轮询，响应依赖变化</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="warning" title="useCallback 的依赖 / useCallback Dependency">
        <p>
          注意 <code className="inline-code">fetchData</code> 的依赖是{" "}
          <code className="inline-code">coin?.symbol</code> 而不是 <code className="inline-code">coin</code> 对象本身。
          因为对象引用每次渲染都会变化，而 symbol 字符串是稳定的。
          这是避免 useCallback/useEffect 无限循环的关键技巧。
        </p>
      </Callout>

      <h3>Null Coin Pattern / null 币种模式</h3>
      <CodeBlock
        language="typescript"
        code={`// 使用方式：
const data = useBinancePrice(selectedCoin);  // 正常使用
const data = useBinancePrice(null);          // 禁用轮询

// Hook 内部处理：
if (!coin) {
  setTicker(null);   // 清空数据
  setKlines([]);
  setError(null);
  return;            // 不启动轮询
}`}
      />

      <Callout type="tip" title="Conditional Hook？">
        <p>
          React 规则说「不能条件性调用 Hook」，但可以通过参数来
          <strong>条件性地执行 Hook 的逻辑</strong>。传入{" "}
          <code className="inline-code">null</code> 让 Hook「空转」
          是一个标准模式。
        </p>
      </Callout>

      <h2>useWatchlist — Multi-Coin Hook / 多币种 Hook</h2>
      <p>
        批量管理多个币种的数据获取，使用{" "}
        <code className="inline-code">Promise.all</code> 并行请求：
      </p>

      <CodeBlock
        filename="src/hooks/useBinancePrice.ts"
        language="typescript"
        code={`export function useWatchlist(
  coins: CoinInfo[],
  intervalMs: number = 5000
): Map<string, CoinPriceData> {
  const [dataMap, setDataMap] = useState<Map<string, CoinPriceData>>(new Map());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAll = useCallback(async () => {
    const results = new Map<string, CoinPriceData>();
    
    // ⭐ 所有币种并行请求
    await Promise.all(
      coins.map(async (coin) => {
        try {
          const [tickerData, klinesData] = await Promise.all([
            get24hTicker(coin.symbol),
            getKlines(coin.symbol, "1h", 24),
          ]);
          results.set(coin.base, {
            coin, ticker: tickerData, klines: klinesData,
            loading: false, error: null, lastUpdated: new Date(),
          });
        } catch (err: any) {
          results.set(coin.base, {
            coin, ticker: null, klines: [],
            loading: false, error: err.message, lastUpdated: null,
          });
        }
      })
    );
    setDataMap(results);
  }, [coins.map((c) => c.symbol).join(",")]);  // ⭐ 用字符串作为依赖

  useEffect(() => {
    if (coins.length === 0) return;
    fetchAll();
    timerRef.current = setInterval(fetchAll, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [coins.map((c) => c.symbol).join(","), intervalMs, fetchAll]);

  return dataMap;
}`}
        highlights={[5, 12, 32, 41]}
      />

      <h3>Key Design Decisions / 关键设计决策</h3>

      <Callout type="pattern" title="Pattern: Join as Dependency Key 拼接字符串作依赖">
        <p>
          <code className="inline-code">{`coins.map(c => c.symbol).join(",")`}</code>{" "}
          将数组转为字符串用作依赖。因为数组引用每次渲染都会变，
          但字符串内容只在实际变化时才不同。
          这是处理数组依赖的一个实用技巧（虽然不够优雅，但很有效）。
        </p>
      </Callout>

      <h2>Why App Doesn&apos;t Use These Hooks / 为什么 App 没用这些 Hook？</h2>
      <p>
        有趣的是，主 App 组件实现了自己的内联轮询逻辑。原因是：
      </p>

      <div className="overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-card-border">
              <th className="text-left py-3 px-4 text-accent font-semibold">Aspect 方面</th>
              <th className="text-left py-3 px-4 text-accent-green font-semibold">Hook Approach</th>
              <th className="text-left py-3 px-4 text-accent-purple font-semibold">App Inline Approach</th>
            </tr>
          </thead>
          <tbody className="text-gray-300">
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">动态增删币种</td>
              <td className="py-3 px-4">需要重建整个 coins 数组</td>
              <td className="py-3 px-4">直接操作 Map + 独立定时器</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">定时器粒度</td>
              <td className="py-3 px-4">所有币种共享一个定时器</td>
              <td className="py-3 px-4">每个币种独立定时器</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">乐观更新</td>
              <td className="py-3 px-4">不支持</td>
              <td className="py-3 px-4">添加时立即显示 loading 卡片</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">错误隔离</td>
              <td className="py-3 px-4">useWatchlist 会一次替换整个 Map</td>
              <td className="py-3 px-4">单个币种错误不影响其他币种</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="tip" title="Key Takeaway 关键收获">
        <p>
          Hook 是很好的<strong>通用抽象</strong>，适合简单场景。
          但当需求变得复杂（动态增删、独立定时器、乐观更新），
          在主组件中实现更精细的控制可能更合适。
          这两种方式不是互斥的——它们代表了不同的抽象级别。
        </p>
      </Callout>

      <h2>Hook Composition Diagram / Hook 组合图</h2>
      <CodeBlock
        language="text"
        code={`┌─── useBinancePrice(coin) ──────────────────────────┐
│                                                     │
│  useState x5  ──→  ticker, klines, loading,         │
│                    error, lastUpdated                │
│                                                     │
│  useRef       ──→  timerRef (定时器 ID)              │
│                                                     │
│  useCallback  ──→  fetchData()                      │
│                    ├── get24hTicker(symbol)          │
│                    └── getKlines(symbol, "1h", 24)   │
│                                                     │
│  useEffect    ──→  fetchData() immediately          │
│                    setInterval(fetchData, 5000)      │
│                    return cleanup                    │
│                                                     │
│  return       ──→  CoinPriceData                    │
└─────────────────────────────────────────────────────┘

┌─── useWatchlist(coins[]) ──────────────────────────┐
│                                                     │
│  useState     ──→  Map<string, CoinPriceData>       │
│  useRef       ──→  timerRef                         │
│  useCallback  ──→  fetchAll() { Promise.all(...) }  │
│  useEffect    ──→  fetchAll() + setInterval         │
│                                                     │
│  return       ──→  Map<string, CoinPriceData>       │
└─────────────────────────────────────────────────────┘`}
      />
    </ChapterLayout>
  );
}
