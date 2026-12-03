// Words the site's own code writes outside the tools: the document pages,
// the contact form and the pricing table. Page copy itself lives in
// content/*.json; everything here is a label, a state or an aria-label that a
// visitor reads, kept by key so no component carries a literal.

export type SiteStrings = {
  doc: {
    onThisPage: string;
    backToTool: string;
    backToBill: string;
    faq: string;
    contactLink: string;
  };
  contact: {
    email: string;
    emailHint: string;
    topic: string;
    topics: Record<string, string>;
    message: string;
    messageHint: string;
    submit: string;
    sending: string;
    sent: string;
    failed: string;
    required: string;
    badEmail: string;
    privacy: string;
    direct: string;
    responseTime: string;
  };
  pricing: {
    monthly: string;
    yearly: string;
    perMonth: string;
    perYear: string;
    billedYearly: string;
    save: string;
    then: string;
    today: string;
    popular: string;
    checkout: string;
    free: string;
    freeCta: string;
    included: string;
    compare: string;
    faq: string;
    trust: string;
    quota: string;
    soldOut: string;
    pending: string;
  };
  footer: {
    brandNote: string;
    rights: string;
  };
};

const zh: SiteStrings = {
  doc: {
    onThisPage: "本页内容",
    backToTool: "回到对账台算月账单",
    backToBill: "算我的月账单",
    faq: "常见问题",
    contactLink: "写信给我们",
  },
  contact: {
    email: "回信邮箱",
    emailHint: "只用来回复这一封信，不会进任何名单。",
    topic: "这是什么",
    topics: {
      "wrong-price": "价格写错了",
      changed: "价格变了",
      listing: "补录一家站",
      order: "核价包与退款",
      privacy: "隐私与删除",
    },
    message: "要核实的内容",
    messageHint: "写清哪家站、哪个模型、哪一天核的价，附上你看到的页面地址就更快。",
    submit: "寄出这封信",
    sending: "正在寄出…",
    sent: "已收到，我们会按你写的邮箱回信。",
    failed: "没寄出去，请稍后再试，或直接发邮件。",
    required: "还有没填的地方",
    badEmail: "邮箱格式看起来不对",
    privacy: "信件只存在本站自己的数据库里，用来回信；不收 API Key。",
    direct: "也可以直接发邮件",
    responseTime: "两个工作日内回信。",
  },
  pricing: {
    monthly: "按月",
    yearly: "按年",
    perMonth: "/ 月",
    perYear: "/ 年",
    billedYearly: "按年扣款",
    save: "省",
    then: "之后",
    today: "今天付",
    popular: "最多人选",
    checkout: "开通并核价",
    free: "免费",
    freeCta: "先免费用对账台",
    included: "包含",
    compare: "逐项对比",
    faq: "常见问题",
    trust: "付款由支付平台处理，本站不保存卡号；随时可以在核价页取消续费。",
    quota: "次云端核价",
    soldOut: "暂停销售",
    pending: "正在打开结账…",
  },
  footer: {
    brandNote: "独立运行的价格核对站",
    rights: "保留所有权利",
  },
};

const en: SiteStrings = {
  doc: {
    onThisPage: "On this page",
    backToTool: "Back to the bill desk",
    backToBill: "Bill my month",
    faq: "Questions",
    contactLink: "Write to us",
  },
  contact: {
    email: "Reply email",
    emailHint: "Only used to answer this message; never added to a list.",
    topic: "What this is",
    topics: {
      "wrong-price": "A price is wrong",
      changed: "A price changed",
      listing: "Add a station",
      order: "Checks and refunds",
      privacy: "Privacy and deletion",
    },
    message: "What to check",
    messageHint: "Name the station, the model and the date you checked, with the page URL if you have it.",
    submit: "Send this message",
    sending: "Sending…",
    sent: "Received. We reply to the address you gave.",
    failed: "It did not send. Try again, or email us directly.",
    required: "Something is still empty",
    badEmail: "That email does not look right",
    privacy: "Your message is stored only in our own database, to reply. No API keys.",
    direct: "Or email directly",
    responseTime: "A reply within two working days.",
  },
  pricing: {
    monthly: "Monthly",
    yearly: "Yearly",
    perMonth: "/ mo",
    perYear: "/ yr",
    billedYearly: "billed yearly",
    save: "save",
    then: "then",
    today: "today",
    popular: "Most picked",
    checkout: "Start checking",
    free: "Free",
    freeCta: "Use the bill desk first",
    included: "Includes",
    compare: "Side by side",
    faq: "Questions",
    trust: "Payment is handled by the payment platform; we never see your card. Cancel any time on the check page.",
    quota: "cloud checks",
    soldOut: "Paused",
    pending: "Opening checkout…",
  },
  footer: {
    brandNote: "An independent price-check desk",
    rights: "All rights reserved",
  },
};

export function siteStringsFor(language: string | undefined): SiteStrings {
  return language === "en" ? en : zh;
}

export const siteStrings = { zh, en };
