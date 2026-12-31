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
    modeLabel: string;
    modeToken: string;
    modeGen: string;
    model: string;
    inputTokens: string;
    outputTokens: string;
    unitHint: string;
    genModel: string;
    genQty: string;
    qtyHint: string;
    genOptTts: string;
    genOptMpx: string;
    genOptVideo: string;
    genOptImages: string;
    unitChars: string;
    unitMpx: string;
    unitSeconds: string;
    unitImages: string;
    unitSpan: string;
    phIn: string;
    phOut: string;
    phQty: string;
    start: string;
    startNotReady: string;
    whatComesBack: string;
    working: string;
    station: string;
    monthly: string;
    gap: string;
    checked: string;
    cheapest: string;
    unverified: string;
    source: string;
    sources: string;
    outputLabel: string;
    genOutputLabel: string;
    cheapestLine: string;
    errorInput: string;
    errorOutput: string;
    errorBoth: string;
    errorInInvalid: string;
    errorOutInvalid: string;
    errorQty: string;
    noResult: string;
    usageLine: string;
    genUsageLine: string;
    summary: string;
    ledgerAria: string;
    gapAmount: string;
    savePng: string;
    saveError: string;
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
    title: "用量对账台",
    intro: "填每月用量，逐站算出月账单和差额，全在这台设备上完成。",
    modeLabel: "算哪种账",
    modeToken: "文本 token",
    modeGen: "模型生成量",
    model: "模型",
    inputTokens: "每月输入 token 数",
    outputTokens: "每月输出 token 数",
    unitHint: "按 token 个数填，例如 30000000 就是三千万。",
    genModel: "模型与计价单位",
    genQty: "每月生成量",
    qtyHint: "按上面选的单位填：选「每张」就填每月张数，选「每秒」就填每月秒数。",
    genOptTts: "语音合成（每千字符）",
    genOptMpx: "图像生成（每百万像素）",
    genOptVideo: "视频生成（每秒）",
    genOptImages: "图像生成（每张）",
    unitChars: "千字符",
    unitMpx: "百万像素",
    unitSeconds: "秒",
    unitImages: "张",
    unitSpan: "单位：{unit}",
    phIn: "例如 2000000",
    phOut: "例如 500000",
    phQty: "按上面选的单位填写",
    start: "计算月账单",
    startNotReady: "先填用量",
    whatComesBack: "填好用量点「计算月账单」，这里逐站列出月账单、差额和核对日期。",
    working: "正在算…",
    station: "站点",
    monthly: "月账单",
    gap: "差额",
    checked: "核对日期",
    cheapest: "最便宜",
    unverified: "未核对",
    source: "价格出处",
    sources: "各站价格出处",
    outputLabel: "逐站月账单与差额",
    genOutputLabel: "逐站生成量月账单与差额",
    cheapestLine: "最便宜：{amount} / 月",
    errorInput: "「每月输入 token 数」还没有填。",
    errorOutput: "「每月输出 token 数」还没有填。",
    errorBoth: "「每月输入 token 数」和「每月输出 token 数」两个都要填。",
    errorInInvalid: "每月输入 token 数不能为负，要填 0 或更大的数字。",
    errorOutInvalid: "每月输出 token 数不能为负，要填 0 或更大的数字。",
    errorQty: "「每月生成量」还没有填。",
    noResult: "还没有账单：填好用量，点「计算月账单」。",
    usageLine: "{model}，每月输入 {input} token、输出 {output} token",
    genUsageLine: "{model}，每月 {units}",
    summary: "{count} 家给出可核对的数字，{unverified} 家未核对。",
    ledgerAria: "{model} 的逐站月账单与差额，计算在本页浏览器完成",
    gapAmount: "贵 {amount}",
    savePng: "把这张账单存成图片",
    saveError: "图片没有生成出来，请再按一次。",
    statusLine: "免费：账单在你浏览器里算完，不上传用量；专业版另加云端核价。",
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
    intro: "Enter your monthly usage and read the monthly bill and the gap station by station, computed on this device.",
    modeLabel: "What to bill",
    modeToken: "Text tokens",
    modeGen: "Model output",
    model: "Model",
    inputTokens: "Monthly input tokens",
    outputTokens: "Monthly output tokens",
    unitHint: "The raw token count, e.g. 30000000 for thirty million.",
    genModel: "Model and pricing unit",
    genQty: "Monthly output",
    qtyHint: "Fill in the unit picked above: images per month, seconds per month, and so on.",
    genOptTts: "语音合成（每千字符）",
    genOptMpx: "图像生成（每百万像素）",
    genOptVideo: "视频生成（每秒）",
    genOptImages: "图像生成（每张）",
    unitChars: "千字符",
    unitMpx: "百万像素",
    unitSeconds: "秒",
    unitImages: "张",
    unitSpan: "单位：{unit}",
    phIn: "例如 2000000",
    phOut: "例如 500000",
    phQty: "按上面选的单位填写",
    start: "Work out the bill",
    startNotReady: "Add the usage first",
    whatComesBack: "Fill in the usage and press the button; each station's bill, the gap and the check date appear here.",
    working: "Working…",
    station: "Station",
    monthly: "Monthly bill",
    gap: "Gap",
    checked: "Checked",
    cheapest: "Cheapest",
    unverified: "Unverified",
    source: "Price source",
    sources: "Price sources",
    outputLabel: "The monthly bill and the gap, station by station",
    genOutputLabel: "The monthly bill and the gap for model output, station by station",
    cheapestLine: "Cheapest: {amount} / month",
    errorInput: "The monthly input token count is missing.",
    errorOutput: "The monthly output token count is missing.",
    errorBoth: "Both the input and the output token counts are needed.",
    errorInInvalid: "The monthly input token count can't be negative — enter 0 or more.",
    errorOutInvalid: "The monthly output token count can't be negative — enter 0 or more.",
    errorQty: "The monthly output is missing.",
    noResult: "No bill yet: fill in the usage, then press the button.",
    usageLine: "{model}, {input} input tokens and {output} output tokens a month",
    genUsageLine: "{model}, {units} a month",
    summary: "{count} stations give a checkable figure, {unverified} unverified.",
    ledgerAria: "The monthly bill and the gap of {model}, station by station, computed in this browser",
    gapAmount: "{amount} more",
    savePng: "Save this bill as an image",
    saveError: "The image did not come out; press again.",
    statusLine: "Free: the bill is computed in this browser, nothing uploaded; the Pro plan adds cloud-checked pricing.",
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
    error: "It did not go through; try again shortly, or write hello@yueliangjiejie.com.",
    errorEmail: "That email address looks incomplete.",
    errorMessage: "The message is empty.",
    placeholder: "For example: sale/claude-sonnet-5-6 is $8.5 per 1M output tokens on 302.AI, not $85.",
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
