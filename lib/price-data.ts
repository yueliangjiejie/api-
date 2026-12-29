// 价格账本：工具（首页对账台）随页面打包的站点与单价。
// 纪律：verified 的行全部读自该站自己的公开价格页，checkedAt 是读到那行数字的日期；
// 核不到出处的行（verified:false）不填数字，只写原因——宁可空着，不编价。
// 与 content/*.json 的关系：11 行对话模型与 content/station-prices.json 的表格逐行一致。

export type Currency = "USD";
export type SiteId = "302ai" | "apimart" | "ofox";

export interface SiteInfo {
  id: SiteId;
  name: string;
  currency: Currency;
  /** 该站价格页（核对出处）。 */
  sourceUrl: string;
  /** 没有官方价格页时的说明，未核对行引用它。 */
  note?: string;
}

export const SITES: SiteInfo[] = [
  { id: "302ai", name: "302.AI", currency: "USD", sourceUrl: "https://302.ai" },
  { id: "apimart", name: "APIMart", currency: "USD", sourceUrl: "https://apimart.ai/pricing" },
  {
    id: "ofox",
    name: "Ofox AI",
    currency: "USD",
    sourceUrl: "https://v2ex.com/t/1193769",
    note: "只有社区帖可查，没有可核对的官网价格页",
  },
];

/** 全站最后一次逐表核对（与 content/station-prices.json 的 lastCheckedAt 一致）。 */
export const LAST_CHECKED = "2026-12-28";

export interface TokenModel {
  id: string;
  /** 展示名，与价格表的模型列一致（302.AI 的折扣渠道模型带 sale/ 前缀）。 */
  name: string;
}

/** 11 个对话模型，顺序即价格表顺序。 */
export const TOKEN_MODELS: TokenModel[] = [
  { id: "claude-sonnet-5-6", name: "sale/claude-sonnet-5-6" },
  { id: "claude-opus-5-6", name: "sale/claude-opus-5-6" },
  { id: "claude-fable-5-2", name: "sale/claude-fable-5-2" },
  { id: "deepseek-v4.1-flash-1017", name: "deepseek-v4.1-flash-1017" },
  { id: "kimi-k3.1-pro", name: "kimi-k3.1-pro" },
  { id: "claude-haiku-5-5", name: "sale/claude-haiku-5-5" },
  { id: "claude-sonnet-5-5", name: "sale/claude-sonnet-5-5" },
  { id: "claude-fable-5-1", name: "sale/claude-fable-5-1" },
  { id: "claude-opus-5-5", name: "sale/claude-opus-5-5" },
  { id: "kimi-k3", name: "kimi-k3" },
  { id: "glm-5.3", name: "glm-5.3" },
];

export interface TokenRow {
  siteId: SiteId;
  modelId: string;
  /** 每百万 token 输入单价（USD，折扣价）。 */
  inPerM: number;
  /** 每百万 token 输出单价（USD，折扣价）。 */
  outPerM: number;
  checkedAt: string;
  sourceUrl: string;
  /** 折扣口径说明。 */
  note?: string;
  /** 只在核不到出处时标 false。 */
  verified?: false;
}

// 302.AI：11 行，与 content/station-prices.json 表格逐行一致。
// APIMart：同模型每百万 token 单价，2026-12-28 从 apimart.ai/pricing 逐行读取。
const AI = "https://302.ai";
const AM = "https://apimart.ai/pricing";
export const TOKEN_PRICES: TokenRow[] = [
  { siteId: "302ai", modelId: "claude-sonnet-5-6", inPerM: 1.7, outPerM: 8.5, checkedAt: "2026-12-22", sourceUrl: AI, note: "现价 8.5 折" },
  { siteId: "302ai", modelId: "claude-opus-5-6", inPerM: 3.4, outPerM: 17, checkedAt: "2026-12-22", sourceUrl: AI, note: "现价 8.5 折" },
  { siteId: "302ai", modelId: "claude-fable-5-2", inPerM: 6.8, outPerM: 34, checkedAt: "2026-11-11", sourceUrl: AI },
  { siteId: "302ai", modelId: "deepseek-v4.1-flash-1017", inPerM: 0.18, outPerM: 0.72, checkedAt: "2026-11-06", sourceUrl: AI, note: "现价 6 折" },
  { siteId: "302ai", modelId: "kimi-k3.1-pro", inPerM: 1.7, outPerM: 8.5, checkedAt: "2026-11-03", sourceUrl: AI },
  { siteId: "302ai", modelId: "claude-haiku-5-5", inPerM: 0.085, outPerM: 0.425, checkedAt: "2026-10-09", sourceUrl: AI },
  { siteId: "302ai", modelId: "claude-sonnet-5-5", inPerM: 1.7, outPerM: 8.5, checkedAt: "2026-09-29", sourceUrl: AI },
  { siteId: "302ai", modelId: "claude-fable-5-1", inPerM: 8.5, outPerM: 42.5, checkedAt: "2026-09-24", sourceUrl: AI },
  { siteId: "302ai", modelId: "claude-opus-5-5", inPerM: 3.4, outPerM: 17, checkedAt: "2026-09-24", sourceUrl: AI },
  { siteId: "302ai", modelId: "kimi-k3", inPerM: 2.55, outPerM: 12.75, checkedAt: "2026-09-22", sourceUrl: AI },
  { siteId: "302ai", modelId: "glm-5.3", inPerM: 0.98, outPerM: 3.08, checkedAt: "2026-09-20", sourceUrl: AI, note: "现价 7 折" },
  { siteId: "apimart", modelId: "claude-sonnet-5-6", inPerM: 1.9, outPerM: 9.5, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "claude-opus-5-6", inPerM: 3.8, outPerM: 19, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "claude-fable-5-2", inPerM: 7.6, outPerM: 38, checkedAt: "2026-12-28", sourceUrl: AM },
  {
    siteId: "apimart",
    modelId: "deepseek-v4.1-flash-1017",
    inPerM: 0,
    outPerM: 0,
    checkedAt: "2026-12-28",
    sourceUrl: AM,
    note: "apimart 只有 deepseek-v4.1-flash 基础版的单价，与本行的 1017 快照不是同一个模型",
    verified: false,
  },
  { siteId: "apimart", modelId: "kimi-k3.1-pro", inPerM: 1.6, outPerM: 8, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "claude-haiku-5-5", inPerM: 0.095, outPerM: 0.475, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "claude-sonnet-5-5", inPerM: 1.9, outPerM: 9.5, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "claude-fable-5-1", inPerM: 9.5, outPerM: 47.5, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "claude-opus-5-5", inPerM: 3.8, outPerM: 19, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "kimi-k3", inPerM: 2.4, outPerM: 12, checkedAt: "2026-12-28", sourceUrl: AM },
  { siteId: "apimart", modelId: "glm-5.3", inPerM: 1.12, outPerM: 3.52, checkedAt: "2026-12-28", sourceUrl: AM },
];

export type UnitId = "tts-chars" | "img-megapixels" | "video-seconds" | "image-count";

/** 生成量口径，顺序即下拉框顺序。 */
export const UNIT_KINDS: UnitId[] = ["tts-chars", "img-megapixels", "video-seconds", "image-count"];

/** 每个口径取的可比模型/产品（各站行共用同一个锚）。 */
export const UNIT_ANCHORS: Record<UnitId, string> = {
  "tts-chars": "MiniMax Speech-2.6-turbo",
  "img-megapixels": "flux-3.1-image（FAST 档）",
  "video-seconds": "Seedance 2.0-mini",
  "image-count": "gpt-image-2-ext（1K）",
};

export interface UnitRow {
  siteId: SiteId;
  unitId: UnitId;
  /** 每单位输出单价（USD）。 */
  price: number;
  checkedAt: string;
  sourceUrl: string;
  /** 该行单价的口径说明。 */
  note?: string;
  verified?: false;
}

export const UNIT_PRICES: UnitRow[] = [
  {
    siteId: "302ai",
    unitId: "tts-chars",
    price: 0.03,
    checkedAt: "2026-12-28",
    sourceUrl: "https://news.302.ai/302-ai-benchmark-lab-review-on-minimax-speech-2-6",
    note: "Speech-2.6-turbo，$30/每百万字符（302.AI 基准实验室实测页），按千字符折算",
  },
  {
    siteId: "apimart",
    unitId: "tts-chars",
    price: 0,
    checkedAt: "2026-12-28",
    sourceUrl: "https://apimart.ai/pricing",
    note: "apimart 的音频 API 按次或按分钟计（Seed Audio 1.5 每分钟 $0.05），没有按千字符可比的语音合成单价",
    verified: false,
  },
  {
    siteId: "apimart",
    unitId: "img-megapixels",
    price: 0.015,
    checkedAt: "2026-12-28",
    sourceUrl: AM,
    note: "FAST 档 1MP 规格 0.15 Credits ≈ $0.015/张，按 1MP 折算每百万像素价；2MP 起按档另计",
  },
  {
    siteId: "302ai",
    unitId: "img-megapixels",
    price: 0,
    checkedAt: "2026-12-28",
    sourceUrl: AI,
    note: "302.AI 图片 API 按张计费，还没核到按百万像素的公开单价",
    verified: false,
  },
  {
    siteId: "apimart",
    unitId: "video-seconds",
    price: 0.011,
    checkedAt: "2026-12-28",
    sourceUrl: AM,
    note: "Seedance 2.0-mini，按秒计价",
  },
  {
    siteId: "302ai",
    unitId: "video-seconds",
    price: 0,
    checkedAt: "2026-12-28",
    sourceUrl: AI,
    note: "302.AI 视频按秒或按次计费，还没核到同名模型的公开单价",
    verified: false,
  },
  {
    siteId: "apimart",
    unitId: "image-count",
    price: 0.0085,
    checkedAt: "2026-12-25",
    sourceUrl: AM,
    note: "1K 规格，Gold 现价 0.085 Credits ≈ $0.0085/张",
  },
  {
    siteId: "302ai",
    unitId: "image-count",
    price: 0,
    checkedAt: "2026-12-28",
    sourceUrl: AI,
    note: "302.AI 图片 API 按张计费，还没核到 gpt-image-2-ext 的公开单张价",
    verified: false,
  },
];

export interface BillLine {
  site: SiteInfo;
  /** 月账单（USD）；未核对为 null。 */
  amount: number | null;
  /** 比最便宜一家贵多少（USD）；未核对或本身最便宜为 null。 */
  gap: number | null;
  cheapest: boolean;
  verified: boolean;
  checkedAt: string | null;
  sourceUrl: string;
  note?: string;
}

export interface TokenBill {
  modelId: string;
  model: string;
  inTokens: number;
  outTokens: number;
  lines: BillLine[];
  verifiedCount: number;
  unverifiedCount: number;
  /** 已核对行里的最贵月账单（对账条共用刻度）。 */
  max: number | null;
  min: number | null;
}

export interface UnitBill {
  unitId: UnitId;
  qty: number;
  anchor: string;
  lines: BillLine[];
  verifiedCount: number;
  unverifiedCount: number;
  max: number | null;
  min: number | null;
}

function normalizeModelKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^(sale|302)\//, "")
    .replace(/^(sale|302)-/, "");
}

export function modelById(id: string): TokenModel | null {
  const direct = TOKEN_MODELS.find((m) => m.id === id);
  if (direct) return direct;
  const key = normalizeModelKey(id);
  return TOKEN_MODELS.find((m) => normalizeModelKey(m.id) === key) ?? null;
}

function lineFrom(
  site: SiteInfo,
  row: { price?: number; inPerM?: number; outPerM?: number } | undefined,
  amount: number | null,
  gap: number | null,
  cheapest: boolean,
  fallbackNote?: string,
): BillLine {
  const verified = Boolean(row) && !(row as { verified?: false } | undefined)?.verified;
  return {
    site,
    amount: verified ? amount : null,
    gap: verified ? gap : null,
    cheapest: verified && cheapest,
    verified,
    checkedAt: verified && row ? (row as { checkedAt: string }).checkedAt : null,
    sourceUrl: site.sourceUrl,
    note: verified ? (row as { note?: string }).note : ((row as { note?: string } | undefined)?.note ?? fallbackNote ?? site.note),
  };
}

/** 逐站算文本 token 月账单：inTokens/outTokens 是每月 token 数（不是百万）。 */
export function computeTokenBill(modelId: string, inTokens: number, outTokens: number): TokenBill | null {
  const model = modelById(modelId);
  if (!model) return null;
  const rows = TOKEN_PRICES.filter((row) => normalizeModelKey(row.modelId) === normalizeModelKey(model.id));
  const raw = SITES.map((site) => {
    const row = rows.find((r) => r.siteId === site.id);
    if (!row || row.verified === false) return { site, row, amount: null as number | null };
    const amount = (inTokens / 1_000_000) * row.inPerM + (outTokens / 1_000_000) * row.outPerM;
    return { site, row, amount: Number.isFinite(amount) ? amount : null };
  });
  const amounts = raw.map((r) => r.amount).filter((a): a is number => a !== null);
  const min = amounts.length ? Math.min(...amounts) : null;
  const max = amounts.length ? Math.max(...amounts) : null;
  const lines: BillLine[] = raw.map((r) =>
    lineFrom(
      r.site,
      r.row,
      r.amount !== null ? Math.round(r.amount * 100) / 100 : null,
      r.amount !== null && min !== null && r.amount > min ? Math.round((r.amount - min) * 100) / 100 : null,
      min !== null && r.amount !== null && r.amount === min,
    ),
  );
  return {
    modelId: model.id,
    model: model.name,
    inTokens,
    outTokens,
    lines,
    verifiedCount: amounts.length,
    unverifiedCount: lines.length - amounts.length,
    min,
    max,
  };
}

/** 逐站算生成量月账单：qty 是每月生成量（单位随口径）。 */
export function computeUnitBill(unitId: UnitId, qty: number): UnitBill | null {
  if (!UNIT_KINDS.includes(unitId)) return null;
  const anchor = UNIT_ANCHORS[unitId];
  const raw = SITES.map((site) => {
    const row = UNIT_PRICES.find((r) => r.unitId === unitId && r.siteId === site.id);
    if (!row || row.verified === false) return { site, row, amount: null as number | null };
    const amount = qty * row.price;
    return { site, row, amount: Number.isFinite(amount) ? amount : null };
  });
  const amounts = raw.map((r) => r.amount).filter((a): a is number => a !== null);
  const min = amounts.length ? Math.min(...amounts) : null;
  const max = amounts.length ? Math.max(...amounts) : null;
  const lines: BillLine[] = raw.map((r) =>
    lineFrom(
      r.site,
      r.row,
      r.amount !== null ? Math.round(r.amount * 100) / 100 : null,
      r.amount !== null && min !== null && r.amount > min ? Math.round((r.amount - min) * 100) / 100 : null,
      min !== null && r.amount !== null && r.amount === min,
    ),
  );
  return {
    unitId,
    qty,
    anchor,
    lines,
    verifiedCount: amounts.length,
    unverifiedCount: lines.length - amounts.length,
    min,
    max,
  };
}

export function formatMoney(value: number): string {
  if (value > 0 && value < 0.005) return "<$0.01";
  return `$${(Math.round(value * 100) / 100).toFixed(2)}`;
}

export function formatUnitPrice(value: number): string {
  return `$${Number(value.toFixed(4))}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

/** 生成量口径对应的单位词键名（组件拿它去 ui-strings 取词）。 */
export const UNIT_WORD_KEY: Record<UnitId, "unitChars" | "unitMpx" | "unitSeconds" | "unitImages"> = {
  "tts-chars": "unitChars",
  "img-megapixels": "unitMpx",
  "video-seconds": "unitSeconds",
  "image-count": "unitImages",
};

/** 生成量口径对应的下拉框标签键名。 */
export const UNIT_OPTION_KEY: Record<UnitId, "genOptTts" | "genOptMpx" | "genOptVideo" | "genOptImages"> = {
  "tts-chars": "genOptTts",
  "img-megapixels": "genOptMpx",
  "video-seconds": "genOptVideo",
  "image-count": "genOptImages",
};
