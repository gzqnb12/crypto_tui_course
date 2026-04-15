import ChapterLayout from "@/components/ChapterLayout";
import CodeBlock from "@/components/CodeBlock";
import Callout from "@/components/Callout";

export default function Chapter03() {
  return (
    <ChapterLayout
      chapterNum="03"
      title="Utility Layer"
      subtitle="API 客户端、币种注册表与格式化工具 — 基础设施层"
    >
      <h2>Overview / 概览</h2>
      <p>
        <code className="inline-code">utils/</code> 目录包含三个纯函数模块，
        它们不依赖 React，是整个应用的基础设施层。这种设计让业务逻辑
        和 UI 完全解耦，方便测试和复用。
      </p>

      <CodeBlock
        language="text"
        code={`utils/
├── api.ts     →  Binance REST API 客户端（网络层）
├── coins.ts   →  币种注册表 + 输入解析器（数据层）
└── format.ts  →  数字/价格/时间格式化（展示层）`}
      />

      <h2>api.ts — Binance API Client / API 客户端</h2>
      <p>
        这是网络层的核心，负责与 Binance 交互。最巧妙的设计是
        <strong>多端点故障转移</strong>机制。
      </p>

      <h3>Multi-Endpoint Failover / 多端点故障转移</h3>
      <CodeBlock
        filename="src/utils/api.ts"
        language="typescript"
        code={`const API_ENDPOINTS = [
  "https://api1.binance.com",
  "https://api2.binance.com",
  "https://api3.binance.com",
  "https://api4.binance.com",
  "https://data-api.binance.vision",
];

let BASE = API_ENDPOINTS[0]!;

/** Probe endpoints and pick the fastest reachable one */
export async function initBestEndpoint(): Promise<string> {
  for (const ep of API_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(\`\${ep}/api/v3/ping\`, {
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (res.ok) {
        BASE = ep;
        return ep;
      }
    } catch {
      // try next — 静默失败，尝试下一个端点
    }
  }
  return BASE; // fallback to default
}`}
        highlights={[15, 16, 22, 23]}
      />

      <Callout type="pattern" title="Pattern: Endpoint Failover 端点故障转移">
        <p>
          顺序探测 5 个端点，每个给 3 秒超时。使用{" "}
          <code className="inline-code">AbortController</code> 控制超时取消。
          这在网络不稳定的环境中（比如中国大陆访问 Binance）非常实用。
        </p>
      </Callout>

      <h3>TypeScript Interfaces / 类型定义</h3>
      <p>
        严格的类型定义是好的 API 客户端的基础：
      </p>
      <CodeBlock
        filename="src/utils/api.ts"
        language="typescript"
        code={`export interface Ticker24h {
  symbol: string;
  priceChange: string;         // 24h 价格变动
  priceChangePercent: string;  // 24h 变动百分比
  lastPrice: string;           // 最新价格
  highPrice: string;           // 24h 最高价
  lowPrice: string;            // 24h 最低价
  volume: string;              // 成交量
  quoteVolume: string;         // 成交额
  openTime: number;            // 开盘时间戳
  closeTime: number;           // 收盘时间戳
  count: number;               // 成交笔数
  // ... more fields
}

export interface Kline {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;               // ⭐ Sparkline 图表使用此字段
  volume: string;
  closeTime: number;
  quoteVolume: string;
  trades: number;
}`}
        highlights={[21]}
      />

      <h3>API Functions / API 函数</h3>
      <CodeBlock
        filename="src/utils/api.ts"
        language="typescript"
        code={`// 通用的 JSON 请求函数
async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(\`Binance API error: \${res.status} \${res.statusText}\`);
  }
  return res.json() as Promise<T>;
}

/** 获取 24h 行情统计 */
export async function get24hTicker(symbol: string): Promise<Ticker24h> {
  return fetchJSON<Ticker24h>(
    \`\${BASE}/api/v3/ticker/24hr?symbol=\${symbol.toUpperCase()}\`
  );
}

/** 获取 K 线/蜡烛图数据 */
export async function getKlines(
  symbol: string,
  interval: string = "1h",
  limit: number = 24
): Promise<Kline[]> {
  const raw = await fetchJSON<any[][]>(
    \`\${BASE}/api/v3/klines?symbol=\${symbol.toUpperCase()}&interval=\${interval}&limit=\${limit}\`
  );
  // Binance 返回的是数组的数组，需要手动映射为对象
  return raw.map((k) => ({
    openTime: k[0] as number,
    open: k[1] as string,
    high: k[2] as string,
    low: k[3] as string,
    close: k[4] as string,
    volume: k[5] as string,
    closeTime: k[6] as number,
    quoteVolume: k[7] as string,
    trades: k[8] as number,
  }));
}`}
        highlights={[2, 26, 27]}
      />

      <Callout type="info" title="泛型 fetchJSON<T>">
        <p>
          <code className="inline-code">{`fetchJSON<T>`}</code> 是一个泛型函数，
          让每个 API 调用都有精确的返回类型。这是 TypeScript API 客户端的标准模式。
        </p>
      </Callout>

      <h2>coins.ts — Coin Registry / 币种注册表</h2>
      <p>
        这个模块维护了一个「人类友好」到「机器友好」的映射表，
        并提供灵活的输入解析。
      </p>

      <h3>Registry / 注册表</h3>
      <CodeBlock
        filename="src/utils/coins.ts"
        language="typescript"
        code={`export interface CoinInfo {
  symbol: string;  // Binance 交易对 e.g. "BTCUSDT"
  name: string;    // 人类可读名 e.g. "Bitcoin"
  base: string;    // 基础资产 e.g. "BTC"
  emoji: string;   // 视觉标识 e.g. "₿"
}

const COINS: Record<string, CoinInfo> = {
  btc:  { symbol: "BTCUSDT",  name: "Bitcoin",   base: "BTC",  emoji: "₿" },
  eth:  { symbol: "ETHUSDT",  name: "Ethereum",  base: "ETH",  emoji: "Ξ" },
  sol:  { symbol: "SOLUSDT",  name: "Solana",    base: "SOL",  emoji: "◎" },
  doge: { symbol: "DOGEUSDT", name: "Dogecoin",  base: "DOGE", emoji: "Ð" },
  // ... 25+ coins in total
};`}
      />

      <h3>Flexible Resolver / 灵活解析器</h3>
      <p>
        <code className="inline-code">resolveCoin()</code> 实现了<strong>级联解析策略</strong>，
        用户可以用多种格式输入：
      </p>
      <CodeBlock
        filename="src/utils/coins.ts"
        language="typescript"
        code={`export function resolveCoin(input: string): CoinInfo | null {
  const cleaned = input.replace(/^\\$/, "").trim().toLowerCase();

  // 1. 直接匹配别名 — "btc" → ✓
  if (COINS[cleaned]) return COINS[cleaned];

  // 2. 按基础资产匹配 — "BTC" → ✓
  for (const coin of Object.values(COINS)) {
    if (coin.base.toLowerCase() === cleaned) return coin;
  }

  // 3. 按交易对匹配 — "BTCUSDT" → ✓
  for (const coin of Object.values(COINS)) {
    if (coin.symbol.toLowerCase() === cleaned) return coin;
  }

  // 4. Fallback: 自动构造 USDT 交易对
  const upper = cleaned.toUpperCase();
  return {
    symbol: \`\${upper}USDT\`,
    name: upper,
    base: upper,
    emoji: "○",   // 通用图标
  };
}`}
        highlights={[4, 8, 13, 18]}
      />

      <Callout type="pattern" title="Pattern: Cascading Resolution 级联解析">
        <p>
          这种「从精确到模糊」的匹配策略非常实用：先尝试精确匹配，
          再尝试宽松匹配，最后 fallback 到通用处理。
          用户输入 <code className="inline-code">$btc</code>、
          <code className="inline-code">btc</code>、
          <code className="inline-code">BTC</code>、
          <code className="inline-code">BTCUSDT</code> 都能正确解析。
        </p>
      </Callout>

      <h2>format.ts — Formatting Utilities / 格式化工具</h2>
      <p>
        纯函数集合，负责将原始数据转换为人类可读的显示格式。
      </p>

      <CodeBlock
        filename="src/utils/format.ts"
        language="typescript"
        code={`/** 自适应小数位的价格格式化 */
export function formatPrice(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "N/A";

  let decimals: number;
  if (num >= 1000) decimals = 2;       // $104,231.56
  else if (num >= 1) decimals = 4;     // $0.6234
  else if (num >= 0.01) decimals = 6;  // $0.002345
  else decimals = 8;                    // $0.00001234  (PEPE, SHIB 等)

  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  });
}

/** 带 $ 前缀的价格 */
export function formatUSD(value: number | string): string {
  return \`$\${formatPrice(value)}\`;
}

/** 百分比格式化（带涨跌标记） */
export function formatPercent(value: number | string): {
  text: string;
  positive: boolean;  // ← 用于 UI 条件着色
} {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return { text: "N/A", positive: true };
  const sign = num >= 0 ? "+" : "";
  return {
    text: \`\${sign}\${num.toFixed(2)}%\`,
    positive: num >= 0,
  };
}

/** 大数量格式化：1.23B, 456.78M, 12.34K */
export function formatVolume(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "N/A";

  if (num >= 1_000_000_000) return \`\${(num / 1_000_000_000).toFixed(2)}B\`;
  if (num >= 1_000_000)     return \`\${(num / 1_000_000).toFixed(2)}M\`;
  if (num >= 1_000)         return \`\${(num / 1_000).toFixed(2)}K\`;
  return num.toFixed(2);
}`}
        highlights={[6, 7, 8, 9, 10, 26, 27]}
      />

      <Callout type="tip" title="Design Decision 设计决策">
        <p>
          <code className="inline-code">formatPercent</code> 返回的不仅是文本，
          还包含 <code className="inline-code">positive</code> 布尔值。
          这个「结构化返回值」让 UI 组件可以基于涨跌来决定颜色
          （绿色 vs 红色），而不需要自己解析字符串。
        </p>
      </Callout>

      <h2>Design Principles / 设计原则总结</h2>
      <p>这三个工具模块体现了几个重要的设计原则：</p>

      <div className="overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-card-border">
              <th className="text-left py-3 px-4 text-accent font-semibold">Principle 原则</th>
              <th className="text-left py-3 px-4 text-accent-green font-semibold">Example 示例</th>
            </tr>
          </thead>
          <tbody className="text-gray-300">
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Pure Functions 纯函数</td>
              <td className="py-3 px-4">所有格式化函数无副作用，输入相同输出相同</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Separation of Concerns 关注点分离</td>
              <td className="py-3 px-4">网络请求、数据模型、显示格式各自独立</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Graceful Degradation 优雅降级</td>
              <td className="py-3 px-4">API 端点故障转移，未知币种 fallback 处理</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">Type Safety 类型安全</td>
              <td className="py-3 px-4">泛型 API 客户端，接口定义确保数据一致性</td>
            </tr>
            <tr className="border-b border-card-border/50">
              <td className="py-3 px-4 font-medium">No React Dependency 不依赖 React</td>
              <td className="py-3 px-4">这些模块可以在任何 TS/JS 环境中使用</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ChapterLayout>
  );
}
