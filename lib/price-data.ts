// The prices the tool computes with: exactly the rows the home page's
// checked-price table shows (content/home.json). Every figure was read from
// the platform's own published price page on the stated date; the source link
// is the authority. A station with no published per-million-token figure is
// carried as unverified and never gets a number invented for it.

export type CheckStatus = "working" | "unconfirmed";

export interface CheckRow {
  id: string;
  site: string;
  model: string;
  /** USD per 1,000,000 input tokens, as published. */
  inPerM: number | null;
  /** USD per 1,000,000 output tokens, as published. */
  outPerM: number | null;
  /** The date this figure was read from the source page (null: unverified). */
  checkedAt: string | null;
  /** A term in force when checked, e.g. a limited-time discount. */
  dateNote: string | null;
  status: CheckStatus;
  sourceUrl: string;
  /** Why no figure: the station bills in a unit this page cannot compare. */
  unverifiedNote?: string;
}

/** The whole home table's check date, stated once under the table. */
export const HOME_TABLE_LAST_CHECKED = "2026-12-30";

export const HOME_CHECK_ROWS: CheckRow[] = [
  {
    id: "302ai-sonnet",
    site: "302.AI",
    model: "sale/claude-sonnet-5-6",
    inPerM: 1.7,
    outPerM: 8.5,
    checkedAt: "2026-12-22",
    dateNote: "限时 8.5 折",
    status: "working",
    sourceUrl: "https://302.ai/",
  },
  {
    id: "302ai-haiku",
    site: "302.AI",
    model: "sale/claude-haiku-5-5",
    inPerM: 0.085,
    outPerM: 0.425,
    checkedAt: "2026-10-09",
    dateNote: "限时 8.5 折",
    status: "working",
    sourceUrl: "https://302.ai/",
  },
  {
    id: "302ai-deepseek",
    site: "302.AI",
    model: "sale/deepseek-v4.1-flash-1017",
    inPerM: 0.18,
    outPerM: 0.72,
    checkedAt: "2026-11-06",
    dateNote: "限时 6 折",
    status: "working",
    sourceUrl: "https://302.ai/",
  },
  {
    id: "302ai-kimi",
    site: "302.AI",
    model: "sale/kimi-k3.1-pro",
    inPerM: 1.7,
    outPerM: 8.5,
    checkedAt: "2026-11-03",
    dateNote: "限时 8.5 折",
    status: "working",
    sourceUrl: "https://302.ai/product/detail/sale%2Fkimi-k3.1-pro",
  },
  {
    id: "apipick",
    site: "api-pick",
    model: "按积分计费，未公布每百万 token 的模型单价",
    inPerM: null,
    outPerM: null,
    checkedAt: null,
    dateNote: null,
    status: "unconfirmed",
    sourceUrl: "https://apipick.com/pricing",
    unverifiedNote: "api-pick 按积分计费，没有公布按百万 token 的模型单价，无法换算成可核对的数字。",
  },
];

export interface BillLine extends CheckRow {
  amount: number | null;
  gap: number | null;
  cheapest: boolean;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * The visitor's two numbers times each row's bundled per-million prices,
 * computed in the browser. Verified rows carry their amount, the gap to the
 * cheapest checked figure and a cheapest mark (ties included); unverified
 * rows stay numberless and keep their honest stamp.
 */
export function computeHomeBill(inTokens: number, outTokens: number): BillLine[] {
  const lines: BillLine[] = HOME_CHECK_ROWS.map((row) => {
    if (row.status === "working" && row.inPerM !== null && row.outPerM !== null) {
      const amount = round2((inTokens / 1_000_000) * row.inPerM + (outTokens / 1_000_000) * row.outPerM);
      return { ...row, amount, gap: null, cheapest: false };
    }
    return { ...row, amount: null, gap: null, cheapest: false };
  });
  const amounts = lines.map((line) => line.amount).filter((a): a is number => a !== null);
  const min = amounts.length > 0 ? Math.min(...amounts) : null;
  if (min !== null) {
    for (const line of lines) {
      if (line.amount === null) continue;
      line.gap = round2(line.amount - min);
      line.cheapest = line.amount === min;
    }
  }
  return lines.sort((a, b) => {
    if (a.amount === null && b.amount === null) return 0;
    if (a.amount === null) return 1;
    if (b.amount === null) return -1;
    return a.amount - b.amount;
  });
}

export function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function formatTokens(value: number): string {
  return value.toLocaleString("en-US");
}
