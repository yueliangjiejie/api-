// Every word the site's own code writes for a visitor: tool labels, states,
// errors, aria-labels and the chrome's words. Page components pass
// uiStringsFor(language) into client tools as a prop; a client component never
// imports lib/site-config or holds a literal of its own.
//
// The value of every key is a plain string, so the whole object can cross the
// server/client boundary. Values with a variable carry {placeholders}; the
// component fills them with fill() from this file.

export type UiStrings = {
  skip: string;
  nav: string;
  home: string;
  pricing: string;
  contact: string;
  bill: {
    title: string;
    intro: string;
    model: string;
    inputTokens: string;
    outputTokens: string;
    unitHint: string;
    months: string;
    start: string;
  startNotReady: string;
  totalsStart: string;
  totalsEmpty: string;
    whatComesBack: string;
    working: string;
    station: string;
    monthly: string;
    gap: string;
    checked: string;
    cheapest: string;
    unverified: string;
    notListed: string;
    source: string;
    totalsTitle: string;
    monthsUnit: string;
    ledgerAria: string;
    gapAmount: string;
    errorInput: string;
    errorOutput: string;
    errorBoth: string;
    errorInvalid: string;
    noResult: string;
    usageLine: string;
    summary: string;
  };
  media: {
    title: string;
    intro: string;
    model: string;
    units: string;
    start: string;
    working: string;
    perUnit: string;
    total: string;
    cheapest: string;
    unverified: string;
    checked: string;
    source: string;
    unitPrice: string;
    errorUnits: string;
    errorInvalid: string;
    noResult: string;
    summary: string;
  };
  check: {
    title: string;
    intro: string;
    site: string;
    start: string;
    working: string;
    quote: string;
    fetchedAt: string;
    unit: string;
    result: string;
    idle: string;
    errorGeneric: string;
    snapshot: string;
    statusOk: string;
  };
  form: {
    email: string;
    emailHint: string;
    category: string;
    message: string;
    messageHint: string;
    submit: string;
    sending: string;
    ok: string;
    error: string;
    errorEmail: string;
    errorMessage: string;
    placeholder: string;
    chars: string;
  };
  common: {
    backToTool: string;
    related: string;
    onThisPage: string;
    readSource: string;
    updated: string;
    opensNew: string;
  };
  faqTitle: string;
};

/** Fill a {placeholder} template. Unknown placeholders are left as written. */
export function fill(template: string, values: Record<string, string | number>): string {
  return String(template).replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

const zh: UiStrings = {
  skip: "跳到主要内容",
  nav: "主导航",
  home: "首页",
  pricing: "价格",
  contact: "联系",
  bill: {
    title: "对账台",
    intro: "选一个模型，填每月真正花掉的 token 数，全在你这台设备上算。",
    model: "模型（按每百万 token 计）",
    inputTokens: "输入 token 数",
    outputTokens: "输出 token 数",
    unitHint: "按 token 个数填，例如 30000000 就是三千万。",
    months: "月数",
    start: "算这张账单",
    startNotReady: "先填两个用量",
  totalsStart: "算出各家整个期间的合计",
  totalsEmpty: "先填上面两个用量，这里就列出各家在所选月数里的合计。",
    whatComesBack: "填好上面几格，这里就列出逐家月账单、最贵的那一截和核对日期。",
    working: "正在算…",
    station: "站点",
    monthly: "月账单",
    gap: "与最便宜差",
    checked: "核对日期",
    cheapest: "最低",
    unverified: "未核对",
    notListed: "未收录",
    source: "价格出处",
    totalsTitle: "按同样用量累计",
    monthsUnit: "{n} 个月",
    ledgerAria: "{model} 的逐站月账单，按 {n} 个月的用量计算",
    gapAmount: "贵 {amount}",
    errorInput: "「每月输入 token 数」还没有填。",
    errorOutput: "「每月输出 token 数」还没有填。",
    errorBoth: "「每月输入 token 数」和「每月输出 token 数」两个都要填。",
    errorInvalid: "两个数都要填 0 或更大的数字。",
    noResult: "还没有账单：填好上面的用量，点「算这张账单」。",
    usageLine: "{model} · 每月输入 {input} token、输出 {output} token",
    summary: "{model}：{count} 家给出可核对的数字，{unverified} 家未核对。",
  },
  media: {
    title: "生成模型账单",
    intro: "图片、视频、语音按张、按秒或按千字符计。选一个模型，填每月生成量，看哪家把同一个模型卖得最便宜。",
    model: "生成媒体模型与计价单位",
    units: "每月生成量（张 / 秒 / 千字符）",
    start: "算生成账单",
    working: "正在算…",
    perUnit: "单价",
    total: "合计",
    cheapest: "最低",
    unverified: "未核对",
    checked: "核对日期",
    source: "价格出处",
    unitPrice: "{price} / {unit}",
    errorUnits: "「每月生成量（张 / 秒 / 千字符）」还没有填。",
    errorInvalid: "生成量要填 0 或更大的数字。",
    noResult: "还没有生成账单：选模型、填每月生成量，点「算生成账单」。",
    summary: "{model} · 每月 {units}",
  },
  check: {
    title: "云端核价",
    intro: "免费比价用的是随页面打包的单价。云端核价由本站服务器当天读那家的价格页，回来的是原文句、抓取时间和单价：一次核一个站。",
    site: "核哪一站",
    start: "云端核价",
    working: "正在读那家的价格页…",
    quote: "原文句",
    fetchedAt: "抓取时间",
    unit: "单价",
    result: "核价结果",
    idle: "还没有核价：选一个站，点「云端核价」。每条结果带原文句和抓取时间。",
    errorGeneric: "这次没核成，过一会再试。",
    snapshot: "本次没读到该站页面，下面是最近一次核对留下的快照。",
    statusOk: "核到了。",
  },
  form: {
    email: "你的邮箱",
    emailHint: "只用来回信，不进邮件列表。",
    category: "来信类别",
    message: "正文",
    messageHint: "带上具体模型名、页面地址或订单号，回信更快。",
    submit: "寄出这封信",
    sending: "正在寄…",
    ok: "信已经存到本站的联系入口，会按你填的邮箱回信。",
    error: "这次没寄出去，过一会再试，或者直接写 hello@yueliangjiejie.com。",
    errorEmail: "邮箱格式不对，请检查「你的邮箱」。",
    errorMessage: "正文还没写。",
    placeholder: "例如：Gemini 3.8 Flash 在 APIMart 的单价是 $0.002，不是 $0.02。",
    chars: "{n} / 4000",
  },
  common: {
    backToTool: "回到对账台",
    related: "本页目录",
    onThisPage: "本页目录",
    readSource: "看原页",
    updated: "最后核对",
    opensNew: "（在新标签打开）",
  },
  faqTitle: "常见问题",
};

const en: UiStrings = {
  ...zh,
  skip: "Skip to main content",
  nav: "Main navigation",
  home: "Home",
  pricing: "Pricing",
  contact: "Contact",
  bill: {
    ...zh.bill,
    title: "The bill desk",
    intro: "Pick a model, enter the tokens you really spend per month, and read the monthly bill station by station. Free, no account, computed on this device.",
    model: "Model (priced per million tokens)",
    inputTokens: "Input tokens",
    outputTokens: "Output tokens",
    unitHint: "The raw token count, e.g. 30000000 for thirty million.",
    months: "Months",
    start: "Work out this bill",
    startNotReady: "Add two token counts",
  totalsStart: "Total each site over the period",
  totalsEmpty: "Fill in the two usage boxes above to total each site over the chosen months.",
    whatComesBack: "Once the usage boxes are filled, the per-site bill appears here with the amount that is the difference and the date each price was checked.",
    station: "Station",
    monthly: "Monthly bill",
    gap: "More than the cheapest",
    checked: "Checked",
    cheapest: "Cheapest",
    unverified: "Unverified",
    notListed: "Not listed",
    totalsTitle: "The same usage, added up",
    monthsUnit: "{n} months",
    ledgerAria: "The monthly bill of {model}, per station, for {n} months of usage",
    gapAmount: "{amount} more",
    errorInput: "Enter the monthly input token count.",
    errorOutput: "Enter the monthly output token count.",
    errorBoth: "Enter both the input and output token counts.",
    errorInvalid: "Both numbers must be 0 or more.",
    noResult: "No bill yet: fill in the usage above, then press the button.",
    usageLine: "{model} · {input} input tokens and {output} output tokens a month",
    summary: "{model}: {count} stations give a checkable figure, {unverified} unverified.",
  },
  media: {
    ...zh.media,
    title: "Generative-model bill",
    intro: "Images, video and speech are sold by the image, the second or the 1k characters. Pick a model, enter the monthly output and see who sells it cheapest.",
    model: "Generative model and unit",
    units: "Output per month (images / seconds / 1k chars)",
    start: "Work out this bill",
    unitPrice: "{price} / {unit}",
    noResult: "No generative bill yet: pick a model and enter the monthly output.",
    summary: "{model} · {units} a month",
  },
  check: {
    ...zh.check,
    title: "Cloud price check",
    intro: "The free comparison uses the unit prices bundled with this page. A cloud check has this site's server read that station's price page today and return the sentence, the fetch time and the unit price: one station per check.",
    site: "Which station",
    start: "Check on the server",
    working: "Reading that station's price page…",
    quote: "Sentence from the page",
    fetchedAt: "Fetched at",
    result: "Check result",
    idle: "No check yet: pick a station, then press the button. Every result carries the sentence and the fetch time.",
    errorGeneric: "That check did not come through; try again shortly.",
    snapshot: "That page could not be read this time; below is the snapshot from the last check.",
    statusOk: "Checked.",
  },
  form: {
    ...zh.form,
    email: "Your email",
    emailHint: "Only used to reply.",
    category: "What it is about",
    message: "Message",
    messageHint: "Name the model and the page address; that answers fastest.",
    submit: "Send this message",
    sending: "Sending…",
    ok: "Your message is stored at the site's contact desk; we reply to the address you gave.",
    error: "It did not go through; try again shortly.",
    errorEmail: "That email address looks incomplete.",
    errorMessage: "The message is empty.",
    placeholder: "For example: Gemini 3.8 Flash is $0.002 per 1M tokens on APIMart, not $0.02.",
    chars: "{n} / 4000",
  },
  common: {
    ...zh.common,
    backToTool: "Back to the bill desk",
    onThisPage: "On this page",
    readSource: "Read the source",
    updated: "Last checked",
    opensNew: " (opens in a new tab)",
  },
  faqTitle: "Questions",
};

export function uiStringsFor(language: string | undefined): UiStrings {
  return (language ?? "zh").toLowerCase().startsWith("en") ? en : zh;
}
