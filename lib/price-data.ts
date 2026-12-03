// The bundled price dataset this site's ledger computes from.
//
// Every row is one station's published unit price for one model, with the page
// it was read from and the date it was checked. A row with `verified: false`
// is a station the site knows about but has not confirmed at the source: the
// ledger shows 未核对 for it and never a number (the site's own rule).
//
// Model ids are compared after lowercasing and collapsing hyphens/spaces, so
// `deepseek-v4.1-flash-1017`, `DeepSeek-V4.1-Flash` and `DeepSeek V4.1 Flash`
// are one model. A different version number is a different model.

export type Currency = "USD" | "CNY";

export type Station = {
  id: string;
  name: string;
  currency: Currency;
  sourceUrl: string;
  note?: string;
};

export type TokenRow = {
  kind: "tokens";
  siteId: string;
  modelId: string;
  currency: Currency;
  inPerM: number;
  outPerM: number;
  sourceUrl: string;
  checkedAt: string;
  verified: boolean;
  note?: string;
};

export type UnitKind = "张" | "秒" | "千字符";

export type UnitRow = {
  kind: "unit";
  siteId: string;
  modelId: string;
  unit: UnitKind;
  currency: Currency;
  perUnit: number;
  sourceUrl: string;
  checkedAt: string;
  verified: boolean;
  note?: string;
};

export type PriceRow = TokenRow | UnitRow;

export const STATIONS: Record<string, Station> = {
  relayswitch: {
    id: "relayswitch",
    name: "RelaySwitch",
    currency: "USD",
    sourceUrl: "https://relayswitch.io/zh/pay",
  },
  crazyrouter: {
    id: "crazyrouter",
    name: "Crazyrouter",
    currency: "USD",
    sourceUrl: "https://crazyrouter.com/pricing",
  },
  apimart: {
    id: "apimart",
    name: "APIMart",
    currency: "USD",
    sourceUrl: "https://apimart.ai/pricing",
  },
  siliconflow: {
    id: "siliconflow",
    name: "硅基流动",
    currency: "CNY",
    sourceUrl: "https://siliconflow.cn/pricing",
    note: "错峰 2–8 点另有折价，本表按全天统一价算。",
  },
  tokenhub: {
    id: "tokenhub",
    name: "词元跳动",
    currency: "CNY",
    sourceUrl: "https://tokenhub.cn/pricing",
  },
};

export const STATION_ORDER = ["relayswitch", "crazyrouter", "apimart", "siliconflow", "tokenhub"];

export type Model = {
  id: string;
  name: string;
  kind: "tokens" | "media";
  unit?: UnitKind;
  note?: string;
};

export const TOKEN_MODELS: Model[] = [
  {
    id: "gemini-3-8-flash",
    name: "Gemini 3.8 Flash",
    kind: "tokens",
    note: "同一天同一串型号查了三个月：版本号改了，口径也跟着改。",
  },
  {
    id: "deepseek-v4-1-flash",
    name: "DeepSeek V4.1 Flash",
    kind: "tokens",
  },
];

export const MEDIA_MODELS: Model[] = [
  { id: "gpt-image-2-ext-1024", name: "gpt-image-2-ext（1024）", kind: "media", unit: "张" },
  { id: "kling-video-sec", name: "Kling Video（按秒）", kind: "media", unit: "秒" },
  { id: "tts-1k-chars", name: "语音合成（按千字符）", kind: "media", unit: "千字符" },
];

export const MODELS: Model[] = [...TOKEN_MODELS, ...MEDIA_MODELS];

export function modelById(id: string): Model | undefined {
  return MODELS.find((model) => model.id === id);
}

export const MONTH_OPTIONS = [1, 3, 6, 12];

export const PRICES: PriceRow[] = [
  // Gemini 3.8 Flash — text, per million tokens.
  {
    kind: "tokens",
    siteId: "relayswitch",
    modelId: "gemini-3-8-flash",
    currency: "USD",
    inPerM: 0.4925,
    outPerM: 2.25,
    sourceUrl: "https://relayswitch.io/zh/pay",
    checkedAt: "2026-12-02",
    verified: true,
    note: "表里按 1M token 记，输入 $0.4925、输出 $2.25。",
  },
  {
    kind: "tokens",
    siteId: "crazyrouter",
    modelId: "gemini-3-8-flash",
    currency: "USD",
    inPerM: 0.75,
    outPerM: 3.75,
    sourceUrl: "https://crazyrouter.com/pricing",
    checkedAt: "2026-12-01",
    verified: true,
  },
  {
    kind: "tokens",
    siteId: "apimart",
    modelId: "gemini-3-8-flash",
    currency: "USD",
    inPerM: 0,
    outPerM: 0,
    sourceUrl: "https://apimart.ai/pricing",
    checkedAt: "2026-12-03",
    verified: false,
    note: "页面把 day / month / year 三种口径混着写，没核出到底是哪个数。",
  },
  {
    kind: "tokens",
    siteId: "siliconflow",
    modelId: "gemini-3-8-flash",
    currency: "CNY",
    inPerM: 0,
    outPerM: 0,
    sourceUrl: "https://siliconflow.cn/pricing",
    checkedAt: "2026-12-03",
    verified: false,
    note: "没有公布这个模型。",
  },
  {
    kind: "tokens",
    siteId: "tokenhub",
    modelId: "gemini-3-8-flash",
    currency: "CNY",
    inPerM: 0,
    outPerM: 0,
    sourceUrl: "https://tokenhub.cn/pricing",
    checkedAt: "2026-12-03",
    verified: false,
    note: "没有公布这个模型。",
  },

  // DeepSeek V4.1 Flash — text, per million tokens.
  {
    kind: "tokens",
    siteId: "relayswitch",
    modelId: "deepseek-v4-1-flash",
    currency: "USD",
    inPerM: 0.25,
    outPerM: 1.2,
    sourceUrl: "https://relayswitch.io/zh/pay",
    checkedAt: "2026-12-02",
    verified: true,
  },
  {
    kind: "tokens",
    siteId: "siliconflow",
    modelId: "deepseek-v4-1-flash",
    currency: "CNY",
    inPerM: 2,
    outPerM: 8,
    sourceUrl: "https://siliconflow.cn/pricing",
    checkedAt: "2026-12-03",
    verified: true,
    note: "页面上一行是 2/8，一行是 1/4，后者是错峰价：本站按全天统一价 2/8 算。",
  },
  {
    kind: "tokens",
    siteId: "tokenhub",
    modelId: "deepseek-v4-1-flash",
    currency: "CNY",
    inPerM: 0.75,
    outPerM: 3,
    sourceUrl: "https://tokenhub.cn/pricing",
    checkedAt: "2026-12-03",
    verified: true,
    note: "站长手动核对过一轮，还没有第三方复核。",
  },
  {
    kind: "tokens",
    siteId: "crazyrouter",
    modelId: "deepseek-v4-1-flash",
    currency: "USD",
    inPerM: 0,
    outPerM: 0,
    sourceUrl: "https://crazyrouter.com/pricing",
    checkedAt: "2026-12-02",
    verified: false,
    note: "价格页没写这个版本。",
  },
  {
    kind: "tokens",
    siteId: "apimart",
    modelId: "deepseek-v4-1-flash",
    currency: "USD",
    inPerM: 0,
    outPerM: 0,
    sourceUrl: "https://apimart.ai/pricing",
    checkedAt: "2026-12-03",
    verified: false,
    note: "只写套餐价，没写单价。",
  },

  // gpt-image-2-ext 1024 — images, per picture.
  {
    kind: "unit",
    siteId: "apimart",
    modelId: "gpt-image-2-ext-1024",
    unit: "张",
    currency: "USD",
    perUnit: 0.0085,
    sourceUrl: "https://apimart.ai/pricing",
    checkedAt: "2026-12-01",
    verified: true,
  },
  {
    kind: "unit",
    siteId: "relayswitch",
    modelId: "gpt-image-2-ext-1024",
    unit: "张",
    currency: "USD",
    perUnit: 0,
    sourceUrl: "https://relayswitch.io/zh/pay",
    checkedAt: "2026-12-02",
    verified: false,
    note: "只按套餐卖，没有单张价。",
  },

  // Kling Video — video, per second (not verified at the source).
  {
    kind: "unit",
    siteId: "apimart",
    modelId: "kling-video-sec",
    unit: "秒",
    currency: "USD",
    perUnit: 0,
    sourceUrl: "https://apimart.ai/pricing",
    checkedAt: "2026-12-03",
    verified: false,
    note: "视频按分辨率分档，页面没给单一秒价。",
  },

  // Speech — per thousand characters (not verified at the source).
  {
    kind: "unit",
    siteId: "siliconflow",
    modelId: "tts-1k-chars",
    unit: "千字符",
    currency: "CNY",
    perUnit: 0,
    sourceUrl: "https://siliconflow.cn/pricing",
    checkedAt: "2026-12-03",
    verified: false,
    note: "语音模型按音色分开定价，还没逐条核。",
  },
];

export const CURRENCY_MARK: Record<Currency, string> = { USD: "$", CNY: "¥" };

export function roundCents(value: number): number {
  if (!Number.isFinite(value)) return value;
  return Math.round((value + Math.sign(value) * 1e-9) * 100) / 100;
}

export function formatMoney(value: number, currency: Currency): string {
  return `${CURRENCY_MARK[currency]}${value.toFixed(2)}`;
}

/** A per-unit price keeps its precision: $0.0085, not $0.01. */
export function formatUnitPrice(value: number, currency: Currency): string {
  return `${CURRENCY_MARK[currency]}${value >= 0.01 ? value.toFixed(2) : value.toFixed(4)}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}

export type BillLine = {
  siteId: string;
  siteName: string;
  currency: Currency;
  amount: number | null;
  gap: number | null;
  cheapest: boolean;
  verified: boolean;
  checkedAt: string;
  sourceUrl: string;
  note?: string;
};

export type TokenBill = {
  modelId: string;
  modelName: string;
  inM: number;
  outM: number;
  months: number;
  monthly: BillLine[];
  totals: { siteId: string; siteName: string; currency: Currency; amount: number | null }[];
  currencies: Currency[];
  cheapestMonthly: number | null;
};

function groupKey(currency: Currency) {
  return currency;
}

/** One station's monthly bill for the given token usage, or null when the
 *  station does not publish a verified price for that model. */
export function tokenMonthly(row: TokenRow, inM: number, outM: number): number {
  return inM * row.inPerM + outM * row.outPerM;
}

export function computeTokenBill(modelId: string, inM: number, outM: number, months: number): TokenBill {
  const model = modelById(modelId) ?? TOKEN_MODELS[0];
  const rows = PRICES.filter((row): row is TokenRow => row.kind === "tokens" && row.modelId === model.id);

  const amounts = new Map<string, { row: TokenRow; amount: number }>();
  for (const row of rows) {
    if (!row.verified) continue;
    amounts.set(row.siteId, { row, amount: roundCents(tokenMonthly(row, inM, outM)) });
  }

  const minByCurrency = new Map<Currency, number>();
  for (const { row, amount } of amounts.values()) {
    const key = groupKey(row.currency);
    const current = minByCurrency.get(key);
    if (current === undefined || amount < current) minByCurrency.set(key, amount);
  }

  const monthly: BillLine[] = rows.map((row) => {
    const found = amounts.get(row.siteId);
    if (!found) {
      return {
        siteId: row.siteId,
        siteName: STATIONS[row.siteId].name,
        currency: row.currency,
        amount: null,
        gap: null,
        cheapest: false,
        verified: false,
        checkedAt: row.checkedAt,
        sourceUrl: row.sourceUrl,
        note: row.note,
      };
    }
    const min = minByCurrency.get(row.currency) ?? found.amount;
    return {
      siteId: row.siteId,
      siteName: STATIONS[row.siteId].name,
      currency: row.currency,
      amount: found.amount,
      gap: roundCents(found.amount - min),
      cheapest: Math.abs(found.amount - min) < 1e-9,
      verified: true,
      checkedAt: row.checkedAt,
      sourceUrl: row.sourceUrl,
      note: row.note,
    };
  });

  const totals = monthly.map((line) => ({
    siteId: line.siteId,
    siteName: line.siteName,
    currency: line.currency,
    amount: line.amount === null ? null : roundCents(line.amount * months),
  }));

  const currencies = Array.from(new Set(rows.map((row) => row.currency)));

  return {
    modelId: model.id,
    modelName: model.name,
    inM,
    outM,
    months,
    monthly,
    totals,
    currencies,
    cheapestMonthly: minByCurrency.get("USD") ?? null,
  };
}

export type UnitBillLine = {
  siteId: string;
  siteName: string;
  currency: Currency;
  unit: UnitKind;
  perUnit: number | null;
  amount: number | null;
  cheapest: boolean;
  checkedAt: string;
  sourceUrl: string;
  note?: string;
};

export type UnitBill = {
  modelId: string;
  modelName: string;
  units: number;
  unit: UnitKind;
  lines: UnitBillLine[];
};

export function computeUnitBill(modelId: string, units: number): UnitBill {
  const model = modelById(modelId) ?? MEDIA_MODELS[0];
  const unit = model.unit ?? "张";
  const rows = PRICES.filter((row): row is UnitRow => row.kind === "unit" && row.modelId === model.id);

  const verified = rows.filter((row) => row.verified);
  let cheapest: number | null = null;
  for (const row of verified) {
    const amount = row.perUnit * units;
    if (cheapest === null || amount < cheapest) cheapest = amount;
  }

  const lines: UnitBillLine[] = rows.map((row) => {
    if (!row.verified) {
      return {
        siteId: row.siteId,
        siteName: STATIONS[row.siteId].name,
        currency: row.currency,
        unit: row.unit,
        perUnit: null,
        amount: null,
        cheapest: false,
        checkedAt: row.checkedAt,
        sourceUrl: row.sourceUrl,
        note: row.note,
      };
    }
    const amount = row.perUnit * units;
    return {
      siteId: row.siteId,
      siteName: STATIONS[row.siteId].name,
      currency: row.currency,
      unit: row.unit,
      perUnit: row.perUnit,
      amount,
      cheapest: cheapest !== null && Math.abs(amount - cheapest) < 1e-9,
      checkedAt: row.checkedAt,
      sourceUrl: row.sourceUrl,
      note: row.note,
    };
  });

  return { modelId: model.id, modelName: model.name, units, unit, lines };
}

/** The example bill the page prints below the tool: same dataset, computed,
 *  never typeset by hand. */
export function exampleBill() {
  return computeTokenBill("deepseek-v4-1-flash", 60, 15, 1);
}
