// The site's own UI words, by key: chrome labels, tool states, form and FAQ
// strings. Pages and client tools take these as props (uiStringsFor(language));
// no component writes a visitor-facing literal itself.

export interface UiStrings {
  skip: string;
  nav: string;
  home: string;
  pricing: string;
  contact: string;
  chrome: {
    headerCta: string;
    brandHome: string;
    brandFallback: string;
    footerBlurb: string;
    rights: string;
  };
  bill: {
    title: string;
    inputTokens: string;
    outputTokens: string;
    unitHint: string;
    phIn: string;
    phOut: string;
    start: string;
    startNotReady: string;
    working: string;
    station: string;
    model: string;
    monthly: string;
    gap: string;
    checked: string;
    checkedAll: string;
    cheapest: string;
    unverified: string;
    stampOk: string;
    outputLabel: string;
    errorInput: string;
    errorOutput: string;
    errorInInvalid: string;
    errorOutInvalid: string;
    usageLine: string;
    summary: string;
    ledgerAria: string;
    gapAmount: string;
    statusLine: string;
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
  salesPausedStamp: string;
  salesPausedNote: string;
  account: {
    google: string;
    email: string;
    emailLink: string;
    sent: string;
    retry: string;
    retrySignIn: string;
    close: string;
    signIn: string;
    signOut: string;
    manage: string;
    upgrade: string;
    account: string;
    comingSoon: string;
    plan: (planName: string) => string;
  };
  shutdownLookup: {
    label: string;
    placeholder: string;
    action: string;
    hint: string;
    noRecords: string;
    noMatch: string;
    backToLookup: string;
  };
  ladder: {
    freeCol: string;
    freeLine: string;
    freeCta: string;
    subCol: string;
    packsCol: string;
    monthly: string;
    annual: string;
    annualSaveNote: string;
    billedMonthly: string;
    billedAnnual: string;
    perMonthNote: string;
    packOnce: string;
    perCheckNote: string;
    creditsMonth: string;
    creditsOnce: string;
    rowPerMonth: string;
    rowPerYear: string;
    recommended: string;
    ladderAria: string;
    billingAria: string;
    subAria: string;
    packsAria: string;
  };
  faqTitle: string;
}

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
  chrome: {
    headerCta: "看收费",
    brandHome: "首页",
    brandFallback: "API 聚合网站",
    footerBlurb: "免费比价在浏览器里算完，不注册、不收集你的用量。",
    rights: "© {year} {brand} · 本站不收 API Key，不代管你的密钥。",
  },
  bill: {
    title: "价格计算器",
    inputTokens: "每月输入 token 数",
    outputTokens: "每月输出 token 数",
    unitHint: "按 token 个数填，例如 30000000 就是三千万。",
    phIn: "例如 2000000",
    phOut: "例如 1000000",
    start: "核对月账单",
    startNotReady: "先填两个 token 数",
    working: "正在核对…",
    station: "站点",
    model: "模型",
    monthly: "月账单",
    gap: "差额",
    checked: "核对日期",
    checkedAll: "整表最近一次复核：",
    cheapest: "最便宜",
    unverified: "未核对",
    stampOk: "已核对",
    outputLabel: "逐站月账单",
    errorInput: "「每月输入 token 数」还没有填。",
    errorOutput: "「每月输出 token 数」还没有填。",
    errorInInvalid: "每月输入 token 数不能为负，要填 0 或更大的数字。",
    errorOutInvalid: "每月输出 token 数不能为负，要填 0 或更大的数字。",
    usageLine: "每月输入 {input} token、输出 {output} token，按随页面打包的单价逐站结算：",
    summary: "{count} 行给出可核对的数字，{unverified} 行未核对。",
    ledgerAria: "逐站月账单与差额，计算在本页浏览器完成",
    gapAmount: "贵 {amount}",
    statusLine: "计算免费、免登录，在本页浏览器完成；价格随页面打包，出处与核对日期逐行可点。",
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
    placeholder: "例如：sale/claude-sonnet-5-6 在 302.AI 的输出单价是 $8.5，不是 $85。",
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
  salesPausedStamp: "暂未开售",
  salesPausedNote: "付费通道开放前不收款：以上套餐暂未开售，价格仅作展示。",
  account: {
    google: "用 Google 账号登录",
    email: "邮箱",
    emailLink: "发送登录链接",
    sent: "登录链接已发送，请查收邮箱。",
    retry: "发送失败，请重试。",
    retrySignIn: "重试登录",
    close: "关闭",
    signIn: "登录",
    signOut: "退出登录",
    manage: "管理订阅",
    upgrade: "升级",
    account: "账户",
    comingSoon: "登录暂未开放",
    plan: (planName) => `套餐：${planName}`,
  },
  shutdownLookup: {
    label: "按平台名查记录",
    placeholder: "输入平台名，如 302.AI",
    action: "查记录",
    hint: "按平台名模糊匹配，不区分大小写。",
    noRecords: "暂无已确认记录。核到一条加一条，核不到出处的消息不编造；判定口径见上节。",
    noMatch: "没有找到匹配的记录。",
    backToLookup: "再查一条关停记录",
  },
  ladder: {
    freeCol: "免费",
    freeLine: "未登录每天 1 次核价；Google 登录后每月 30 次。",
    freeCta: "登录领每月额度",
    subCol: "核价订阅",
    packsCol: "一次性核价包",
    monthly: "月付",
    annual: "年付",
    annualSaveNote: "年付合计省 {save}（约 {pct}%）",
    billedMonthly: "每月计费",
    billedAnnual: "按年计费",
    perMonthNote: "合 {p}/月",
    packOnce: "一次买断，核价额度永不过期",
    perCheckNote: "约 {p}/次",
    creditsMonth: "{n} 次/月",
    creditsOnce: "{n} 次",
    rowPerMonth: "{p}/月",
    rowPerYear: "{p}/年",
    recommended: "推荐",
    ladderAria: "核价套餐：免费、订阅与一次性包，选中行即换该列大字价格",
    billingAria: "订阅计费周期",
    subAria: "订阅档位",
    packsAria: "核价包档位",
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
  chrome: {
    headerCta: "Pricing",
    brandHome: "home",
    brandFallback: "API Aggregator",
    footerBlurb: "The free comparison runs in your browser — no sign-up, nothing collected.",
    rights: "© {year} {brand} · We never take or hold your API keys.",
  },
  bill: {
    ...zh.bill,
    title: "The bill desk",
    inputTokens: "Monthly input tokens",
    outputTokens: "Monthly output tokens",
    unitHint: "Enter the raw token count — 30000000 is thirty million.",
    phIn: "e.g. 2000000",
    phOut: "e.g. 1000000",
    start: "Work out the bill",
    startNotReady: "Fill in both token counts first",
    working: "Working…",
    station: "Station",
    model: "Model",
    monthly: "Monthly bill",
    gap: "Gap",
    checked: "Check date",
    checkedAll: "Whole table last re-checked:",
    cheapest: "Cheapest",
    unverified: "Unverified",
    stampOk: "Verified",
    outputLabel: "The bill of every station, side by side",
    errorInput: "Monthly input tokens is still empty.",
    errorOutput: "Monthly output tokens is still empty.",
    errorInInvalid: "Monthly input tokens cannot be negative — enter 0 or more.",
    errorOutInvalid: "Monthly output tokens cannot be negative — enter 0 or more.",
    usageLine:
      "{input} input tokens and {output} output tokens a month, billed at each station's bundled price:",
    summary: "{count} rows give a checkable figure; {unverified} rows are unverified.",
    ledgerAria: "Each station's monthly bill and its gap to the cheapest, computed in this browser",
    gapAmount: "{amount} more",
    statusLine:
      "Free, no sign-up, computed in this browser; prices are bundled with the page, every source and check date a link.",
  },
  form: {
    ...zh.form,
    email: "Your email",
    emailHint: "Only used to reply — never added to a list.",
    category: "What is this about",
    message: "Message",
    messageHint: "Include the model name, page address or order number and we can reply faster.",
    submit: "Send the note",
    sending: "Sending…",
    ok: "The note is stored at this site's contact desk; we will reply to the email you gave.",
    error: "This one did not go through — try again in a moment, or write hello@yueliangjiejie.com directly.",
    errorEmail: "That email address does not look complete — check it once more.",
    errorMessage: "The message is still empty.",
    placeholder: "For example: sale/claude-sonnet-5-6 at 302.AI costs $8.5 per million output tokens, not $85.",
    chars: "{n} / 4000",
  },
  common: {
    ...zh.common,
    backToTool: "Back to the bill desk",
    related: "On this page",
    onThisPage: "On this page",
    readSource: "Source page",
    updated: "Last checked",
    opensNew: "(opens in a new tab)",
  },
  salesPausedStamp: "Not on sale yet",
  salesPausedNote: "No payments are taken before the paid channel opens; the plans below are shown for reference only.",
  account: {
    google: "Continue with Google",
    email: "Email",
    emailLink: "Send sign-in link",
    sent: "Check your inbox for a sign-in link.",
    retry: "Could not send the link. Try again.",
    retrySignIn: "Retry sign-in",
    close: "Close",
    signIn: "Sign in",
    signOut: "Sign out",
    manage: "Manage subscription",
    upgrade: "Upgrade",
    account: "Account",
    comingSoon: "Sign-in coming soon",
    plan: (planName) => `Plan: ${planName}`,
  },
  shutdownLookup: {
    label: "Look up a platform",
    placeholder: "Platform name, e.g. 302.AI",
    action: "Search records",
    hint: "Fuzzy match on the platform name, case-insensitive.",
    noRecords: "No confirmed records yet. Entries are added one by one as their official sources are checked; the criteria above explain what counts.",
    noMatch: "No matching record found.",
    backToLookup: "Search another shutdown record",
  },
  ladder: {
    freeCol: "Free",
    freeLine: "1 check a day without signing in; 30 a month after Google sign-in.",
    freeCta: "Sign in for the monthly quota",
    subCol: "Subscription",
    packsCol: "One-time packs",
    monthly: "Monthly",
    annual: "Annual",
    annualSaveNote: "Paying annually saves {save} (about {pct}%)",
    billedMonthly: "billed monthly",
    billedAnnual: "billed annually",
    perMonthNote: "{p}/mo equivalent",
    packOnce: "Buy once — checks never expire",
    perCheckNote: "about {p}/check",
    creditsMonth: "{n} checks a month",
    creditsOnce: "{n} checks",
    rowPerMonth: "{p}/mo",
    rowPerYear: "{p}/yr",
    recommended: "Recommended",
    ladderAria: "Plans: free, subscription and one-time packs — pick a row to change the column's headline price",
    billingAria: "Billing period",
    subAria: "Subscription tier",
    packsAria: "Pack tier",
  },
  faqTitle: "Common questions",
};

const STRINGS: Record<string, UiStrings> = { zh, en };

export function uiStringsFor(language: string | undefined | null): UiStrings {
  return STRINGS[language ?? "zh"] ?? zh;
}
