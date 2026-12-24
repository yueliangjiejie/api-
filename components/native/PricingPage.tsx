"use client";

import { useState } from "react";
import pricing from "../../content/pricing.json";
import { usePaywallReadiness, checkoutHref } from "../Paywall";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { SevenDayStats } from "../site/SevenDayStats";
import { CopyLine, CopyText } from "../site/CopyText";

type Item = { title?: string; body?: string };
type Row = { cells?: string[] };
type Table = {
  caption?: string;
  columns?: string[];
  rows?: Row[];
  lastCheckedAt?: string;
};
type Section = {
  id?: string;
  title?: string;
  body?: string;
  items?: Item[];
  table?: Table;
};

const content = pricing as {
  h1: string;
  heroText: string;
  sections: Section[];
  faq?: { question: string; answer: string }[];
};

type Figure = {
  id: string;
  name: string;
  figure: string;
  per: string;
  strike?: string;
  then: string;
  benefits: string[];
  specs: string[];
  cta: string;
  href: string;
  buyCta?: string;
  compareLine?: string;
  primary?: boolean;
  flag?: string;
};

const FREE: Figure = {
  id: "free",
  name: "免费版",
  figure: "$0",
  per: "永久",
  then: "免注册，在浏览器里算",
  benefits: ["几家站的月账单与差额，一屏算完", "关掉网络也照常重算", "不限次数，不用注册"],
  specs: ["云端核价不在免费版", "CSV 导出不在免费版"],
  cta: "先算一遍免费账单",
  href: "/#tool",
  primary: true,
};

const PRO_MONTHLY: Figure = {
  id: "pro",
  name: "专业版（月付）",
  figure: "$6",
  per: "/ 月",
  then: "按月续费，随时可停",
  benefits: [
    "不用自己一个个开价格页：服务端当日去核",
    "每次核价留下抓取时间，方便对账",
    "核价记录可导出 CSV",
  ],
  specs: ["每月 150 次云端核价", "额度每月重置，不累计"],
  cta: "开放时通知我",
  buyCta: "开通专业版 · $6/月",
  href: "/contact/",
  flag: "每月都要核价",
};

const PRO_YEARLY: Figure = {
  id: "pro-annual",
  name: "专业版（年付）",
  figure: "$5",
  per: "/ 月",
  strike: "$6",
  then: "省 17%，按年 $60 计费",
  benefits: [
    "同样的当日核价，一次付清一年",
    "不用每月续费，额度仍是每月 150 次",
    "核价记录可导出 CSV",
  ],
  specs: ["每年 1,800 次云端核价，按月发放", "额度每月重置，不累计"],
  cta: "开放时通知我",
  buyCta: "开通专业版 · $60/年",
  href: "/contact/",
};

const PACK: Figure = {
  id: "pack-7d",
  name: "7 天核价包",
  figure: "$3",
  per: "一次性",
  then: "7 天内 20 次，到期不续费",
  benefits: [
    "就这一次决定：核完就走，不留订阅",
    "和订阅里核出来的一样",
    "留下抓取时间，方便回看",
  ],
  specs: ["7 天有效，20 次核价", "$3 一次性付款"],
  cta: "开放时通知我",
  buyCta: "获取 7 天核价包 — $3 一次",
  compareLine: "专业版 $6/月 · 年付省 $12",
  href: "/contact/",
  primary: true,
};

function PlanCard({ plan }: { plan: Figure }) {
  const ready = usePaywallReadiness();
  const sellable = ready && plan.id !== "free";
  // 一次定价展示只报一次 paywall_shown：只有主推档（7 天包）这一个元素带
  // 价墙标记；各档位逐个标记会让同一次展示重复计数。转换漏斗里「看到付费卡」
  // 由此一次展示记一次。
  const marks =
    plan.id === "pack-7d"
      ? { "data-shipsite-paywall": "", "data-shipsite-moment": "page", "data-shipsite-offer": plan.id }
      : {};
  return (
    <article className={`plan-card${plan.flag ? " plan-card--featured" : ""}`} data-plan={plan.id} {...marks}>
      <h3>{plan.name}</h3>
      <p className="plan-card__price">
        <span className="plan-card__figure">{plan.figure}</span>
        <span className="plan-card__per">{plan.per}</span>
        {plan.strike ? (
          <span className="plan-card__strike">
            <s>{plan.strike}</s> / 月
          </span>
        ) : null}
      </p>
      <p className="plan-card__then">{plan.then}</p>
      {plan.id !== "free" ? (
        plan.id === "pack-7d" ? (
          <p className="plan-card__soon">暂未开售：付费通道开放前不收款。</p>
        ) : (
          <p className="plan-card__soon">
            开售后：点「开通」→ 到支付服务商页面付款 → 额度当场入账，可随时停。
          </p>
        )
      ) : null}
      <ul className="plan-card__for">
        {plan.benefits.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {plan.flag ? <p className="plan-card__flag">{plan.flag}</p> : null}
      <ul className="plan-card__specs">
        {plan.specs.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {sellable ? (
        <a
          className={`btn ${plan.primary ? "btn--primary" : "btn--ghost"}`}
          href={checkoutHref(plan.id)}
          data-shipsite-cta
          data-shipsite-moment="page"
          data-product={plan.id}
          data-shipsite-offer={plan.id}
        >
          {plan.buyCta ?? plan.cta}
        </a>
      ) : (
        <a className={`btn ${plan.primary ? "btn--primary" : "btn--ghost"}`} href={plan.href}>
          {plan.cta}
        </a>
      )}
      {plan.compareLine ? <p className="plan-card__compare">{plan.compareLine}</p> : null}
    </article>
  );
}

export function PricingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const ready = usePaywallReadiness();
  const sections = content.sections ?? [];

  return (
    <div className="site">
      <SiteHeader currentPath="/pricing/" />
      <main id="main">
        <section className="price-hero">
          <div className="container">
            <h1>{content.h1}</h1>
            <p className="lead">
              <CopyLine text={content.heroText} />
            </p>
            <div className="price-hero__bar">
              <div className="billing-toggle" role="group" aria-label="计费周期">
                <button
                  type="button"
                  aria-pressed={billing === "monthly"}
                  onClick={() => setBilling("monthly")}
                >
                  月付
                </button>
                <button
                  type="button"
                  aria-pressed={billing === "yearly"}
                  onClick={() => setBilling("yearly")}
                >
                  年付 <span className="billing-toggle__save">省 17%</span>
                </button>
              </div>
              <p className="price-hero__note">价格以美元结算，额度当月用不完不累计{ready ? "。" : "；付费通道即将开放，现在不收款。"}</p>
            </div>
          </div>
        </section>

        <section id="plans" className="price-plans" aria-label="方案">
          <div className="container">
            <div className="price-plans__head">
              <h2>选一个方案</h2>
              <p>{ready ? "免费版不用注册；付费版按次做云端核价，结账由支付服务商完成。" : "免费版不用注册；付费版按次做云端核价，付费通道还没开放，今天不必付款。"}</p>
              <p className="muted">付费买到的是核好的当日价：下面是一条真实核出来的记录，样式与订阅里完全一致。</p>
            </div>
            <div className="pricing-grid">
              <PlanCard plan={FREE} />
              <PlanCard plan={billing === "monthly" ? PRO_MONTHLY : PRO_YEARLY} />
              <PlanCard plan={PACK} />
            </div>
            {/* 报价区正下方的两行真实证明：退款摘要逐字取自 /refunds/ 页自己的摘要原句；
                真实结果数读 /api/_site/summary 的原始计数，与本页其他统计块同一端点。 */}
            <div className="pricing-proof">
              <p className="pricing-proof__refunds">
                退款与取消写在<a href="/refunds/">退款说明</a>里：免费比价不收费，不涉及退款。云端核价在返回价格原文行与抓取时间后才计入额度；7
                天内一次没用过的购买可以申请全额退款。
              </p>
              <SevenDayStats className="pricing-proof__stats" />
            </div>
            {/* orq_r1re790r1r（review 第 6 步「信任」）：一条真实核出来的记录。数值逐字取
                content/home.json 里 RelaySwitch × Gemini 3.8 Flash 的行与 lib/price-data
                的同一行（核对日 2026-12-02），不另编数字；出处链接文字与首页表格一致。 */}
            <div className="pricing-proof" data-shipsite-proof>
              <h2>核出来的长什么样（真实示例）</h2>
              <p className="muted">付费核价返回的就是这样的行：当日单价、站方原文出处、抓取时间。</p>
              <div className="compare-scroll">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">站点</th>
                      <th scope="col">模型</th>
                      <th scope="col">单价（每百万 token）</th>
                      <th scope="col">出处</th>
                      <th scope="col">核对日期</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">RelaySwitch</th>
                      <td>Gemini 3.8 Flash</td>
                      <td>输入 $0.4925 / 输出 $2.25</td>
                      <td>
                        <a href="https://relayswitch.io/zh/pricing" target="_blank" rel="noopener noreferrer">
                          relayswitch.io/zh/pricing
                        </a>
                      </td>
                      <td>
                        <time dateTime="2026-12-02">2026-12-02</time>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </section>

        <div className="container price-body">
          {sections.map((section) => {
            if (section.id === "plans") return null;
            if (section.id === "compare" && section.table) {
              const table = section.table;
              return (
                <section className="compare-wrap" id="compare" key={section.id}>
                  <h2>{section.title}</h2>
                  {table.caption ? <p className="muted">{table.caption}</p> : null}
                  <div className="compare-scroll">
                    <table className="compare-table">
                      <thead>
                        <tr>
                          {(table.columns ?? []).map((column) => (
                            <th key={column} scope="col">
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(table.rows ?? []).map((row, index) => (
                          <tr key={index}>
                            {(row.cells ?? []).map((cell, cellIndex) =>
                              cellIndex === 0 ? (
                                <th key={cellIndex} scope="row">
                                  {cell}
                                </th>
                              ) : (
                                <td key={cellIndex}>{cell}</td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {table.lastCheckedAt ? (
                    <p className="compare-note">
                      本站价格于{" "}
                      <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time> 核对。
                    </p>
                  ) : null}
                </section>
              );
            }
            if (section.id === "checkout") {
              return (
                <section className="price-note" id="checkout" key={section.id}>
                  <h2>{section.title}</h2>
                  <CopyText text={section.body ?? ""} className="muted" />
                </section>
              );
            }
            return (
              <section className="price-note" id={section.id} key={section.id}>
                {section.title ? <h2>{section.title}</h2> : null}
                {section.body ? <CopyText text={section.body} /> : null}
              </section>
            );
          })}

          {content.faq && content.faq.length > 0 ? (
            <section className="faq-block" id="faq">
              <h2>常见问题</h2>
              <dl className="faq-list">
                {content.faq.map((entry) => (
                  <div className="faq-item" key={entry.question}>
                    <dt>{entry.question}</dt>
                    <dd>
                      <CopyText text={entry.answer} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
