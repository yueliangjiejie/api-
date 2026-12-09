// Strings for the secondary tools and the site's own forms. They live beside
// lib/ui-strings.ts so every visitor-facing word still comes from lib/ by key.
//
// These objects cross to Client Components as props, so they must be plain
// serialisable data: no functions. A string that needs a value carries a hole
// ({n}, {price}, {pct}) and the component fills it with fill() from
// lib/ui-strings.ts.

import { fill } from "./ui-strings";

export type FinderStrings = {
  label: string;
  hint: string;
  short: string;
  count: string;
  empty: string;
  contact: string;
  checked: string;
  source: string;
};

const finderZh: FinderStrings = {
  label: "站点或模型名",
  hint: "写两个字以上，只留下匹配的行。",
  short: "至少写两个字再筛。",
  count: "共 {n} 条。",
  empty: "没有匹配的行。把这条发给联系页，我们下轮补录。",
  contact: "去联系页",
  checked: "核对日期",
  source: "出处",
};

const finderEn: FinderStrings = {
  label: "Station or model",
  hint: "Two characters or more keeps the matching rows.",
  short: "Type at least two characters.",
  count: "{n} rows.",
  empty: "No matching row. Send it to the contact page and we add it next round.",
  contact: "Contact page",
  checked: "Checked",
  source: "Source",
};

export function finderUiStrings(language: string): FinderStrings {
  return language.startsWith("en") ? finderEn : finderZh;
}

export type FoldStrings = {
  title: string;
  intro: string;
  count: string;
  size: string;
  result: string;
  start: string;
  error: string;
  empty: string;
};

const foldZh: FoldStrings = {
  title: "按百万像素算",
  intro: "图片按尺寸卖时，先折成百万像素，再和按张卖的那家比。",
  count: "每月张数",
  size: "分辨率",
  result: "每月百万像素",
  start: "折算",
  error: "先填每月张数，再选分辨率。",
  empty: "填上张数与分辨率，这里给出百万像素。",
};

const foldEn: FoldStrings = {
  title: "Fold to megapixels",
  intro: "When images are sold by size, fold them to megapixels first.",
  count: "Images per month",
  size: "Resolution",
  result: "Megapixels per month",
  start: "Fold",
  error: "Fill images per month and pick a resolution.",
  empty: "Fill the count and the resolution to see megapixels.",
};

export function foldUiStrings(language: string): FoldStrings {
  return language.startsWith("en") ? foldEn : foldZh;
}

export type PricingStrings = {
  monthly: string;
  yearly: string;
  perMonth: string;
  billedYearly: string;
  save: string;
  monthlyHint: string;
  popular: string;
  freeCta: string;
  teamCta: string;
  ctaMonthly: string;
  ctaYearly: string;
  ctaPack: string;
  currencyNote: string;
  comingSoon: string;
};

const pricingZh: PricingStrings = {
  monthly: "月付",
  yearly: "年付",
  perMonth: "/ 月",
  billedYearly: "按年 {price} 计费",
  save: "比月付省 {pct}",
  monthlyHint: "随时可停，按月续。",
  popular: "多数人选这个",
  freeCta: "免费用比价",
  teamCta: "说说你的量",
  ctaMonthly: "订阅专业版",
  ctaYearly: "订阅年付专业版",
  ctaPack: "买 7 天核价包",
  currencyNote: "结账按美元计价，卡组织按当日汇率折算。",
  comingSoon: "收款正在接通，先免费用比价",
};

const pricingEn: PricingStrings = {
  monthly: "Monthly",
  yearly: "Yearly",
  perMonth: "/ mo",
  billedYearly: "Billed {price} yearly",
  save: "Save {pct} vs monthly",
  monthlyHint: "Cancel any time, renews monthly.",
  popular: "Most picked",
  freeCta: "Use the free comparison",
  teamCta: "Tell us your volume",
  ctaMonthly: "Subscribe to Pro",
  ctaYearly: "Subscribe to yearly Pro",
  ctaPack: "Buy the 7-day pack",
  currencyNote: "Checkout is in USD; your card network converts at its own rate.",
  comingSoon: "Card checkout is being connected — the comparison is free meanwhile",
};

export function pricingUiStrings(language: string): PricingStrings {
  return language.startsWith("en") ? pricingEn : pricingZh;
}

export type ContactStrings = {
  heading: string;
  email: string;
  emailHint: string;
  category: string;
  categories: { value: string; label: string }[];
  message: string;
  messageHint: string;
  submit: string;
  sending: string;
  sent: string;
  failed: string;
  missing: string;
  emailInvalid: string;
  asideTitle: string;
};

const contactZh: ContactStrings = {
  heading: "寄一封信给本站",
  email: "你的邮箱",
  emailHint: "只用来回信，不会拿去做别的。",
  category: "来信类别",
  categories: [
    { value: "wrong-price", label: "纠错一处价" },
    { value: "changed", label: "某家价格变了" },
    { value: "listing", label: "补录一家站或模型" },
    { value: "order", label: "订单与退款" },
    { value: "privacy", label: "下架或删除数据" },
  ],
  message: "要写的话",
  messageHint: "带上模型名、站名，和你在哪看到的那一句，回起来最快。",
  submit: "寄出这封信",
  sending: "正在寄…",
  sent: "信已经存下了，我们按上面的邮箱回你。",
  failed: "信没寄出去，请再试一次。",
  missing: "邮箱和要写的话都要填，才能寄。",
  emailInvalid: "这个邮箱看起来少了一点东西。",
  asideTitle: "也可以直接写信",
};

const contactEn: ContactStrings = {
  heading: "Write to us",
  email: "Your email",
  emailHint: "Only used to reply.",
  category: "Kind of note",
  categories: [
    { value: "wrong-price", label: "Fix a price" },
    { value: "changed", label: "A station changed its price" },
    { value: "listing", label: "Add a station or model" },
    { value: "order", label: "Orders and refunds" },
    { value: "privacy", label: "Remove data" },
  ],
  message: "Your message",
  messageHint: "Name the model, the station and where you saw the line; that answers fastest.",
  submit: "Send the message",
  sending: "Sending…",
  sent: "The message is stored; we reply to the address above.",
  failed: "It did not send. Try again.",
  missing: "Both the email and the message are needed.",
  emailInvalid: "That email address looks incomplete.",
  asideTitle: "Or write to us directly",
};

export function contactUiStrings(language: string): ContactStrings {
  return language.startsWith("en") ? contactEn : contactZh;
}

export type LegalStrings = {
  toc: string;
  back: string;
  updated: string;
};

const legalZh: LegalStrings = { toc: "本页目录", back: "回到对账台", updated: "最近更新" };
const legalEn: LegalStrings = { toc: "On this page", back: "Back to the ledger", updated: "Last updated" };

export function legalUiStrings(language: string): LegalStrings {
  return language.startsWith("en") ? legalEn : legalZh;
}

/** Re-exported so a component that fills a template imports it from one place. */
export { fill };
