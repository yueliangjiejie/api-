"use client";

import { useState } from "react";
import pricing from "../../content/pricing.json";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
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
  checkout?: boolean;
  flag?: string;
};

const FREE: Figure = {
  id: "free",
  name: "免费版",
  figure: "$0",
  per: "永久",
  then: "不登录、不上传、不限次数",
  benefits: ["浏览器里立刻算出几家站点各自的月账单与差额", "每条价格旁标着核对日期和出处链接", "关掉网络也照常重算"],
  specs: ["云端核价不在免费版", "CSV 导出不在免费版"],
  cta: "先算一遍免费账单",
  href: "/#bill",
};

const PRO_MONTHLY: Figure = {
  id: "pro",
  name: "专业版（月付）",
  figure: "$6",
  per: "/ 月",
  then: "按月续费，随时可停",
  benefits: ["今天的单价由服务端现开该站价格页核出", "回引站方原句与抓取时间，并和上一份快照并排", "核价记录与 CSV 导出"],
  specs: ["每月 150 次云端核价", "额度每月重置，不累计"],
  cta: "购买专业版（月付）",
  href: "/api/pay/checkout?plan=pro",
  checkout: true,
  flag: "每月都要核价",
};

const PRO_YEARLY: Figure = {
  id: "pro-yearly",
  name: "专业版（年付）",
  figure: "$5",
  per: "/ 月",
  strike: "$6",
  then: "省 17%，按年 $60 计费",
  benefits: ["和专业版同样的现核、原句回引与快照并排", "一次付清一年，不用每月续费", "核价记录与 CSV 导出"],
  specs: ["每月 150 次云端核价", "额度每月重置，不累计"],
  cta: "购买专业版（年付）",
  href: "/api/pay/checkout?plan=pro-yearly",
  checkout: true,
};

const PACK: Figure = {
  id: "pack-7d",
  name: "7 天核价包",
  figure: "$3",
  per: "一次性",
  then: "7 天内 20 次，到期不续费",
  benefits: ["就这一次决定：核完就走，不留订阅", "和在订阅里核出来的一模一样", "当日单价、站方原文、抓取时间"],
  specs: ["7 天有效，20 次核价", "$3 一次性付款"],
  cta: "购买 7 天核价包",
  href: "/api/pay/checkout?plan=pack-7d",
  checkout: true,
};

function PlanCard({ plan }: { plan: Figure }) {
  return (
    <article className={`plan-card${plan.flag ? " plan-card--featured" : ""}`} data-plan={plan.id}>
      <h3>{plan.name}</h3>
      <p className="plan-card__price">
        <span className="plan-card__figure">{plan.figure}</span>
        <span className="plan-card__per">{plan.per}</span>
        {plan.strike ? (
          <span className="plan-card__strike">
            <s>{plan.strike}</s>/ 月
          </span>
        ) : null}
      </p>
      <p className="plan-card__then">{plan.then}</p>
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
      <a
        className={`btn ${plan.checkout && plan.flag ? "btn--primary" : "btn--ghost"}${
          plan.checkout ? " plan-card__cta" : ""
        }`}
        href={plan.href}
        {...(plan.checkout
          ? { "data-shipsite-checkout": "true", "data-product": plan.id }
          : {})}
      >
        {plan.cta}
      </a>
    </article>
  );
}

export function PricingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const sections = content.sections ?? [];

  return (
    <div className="site">
      <SiteHeader currentPath="/pricing/" />
      <main id="main">
        <section className="price-hero">
          <div className="container">
            <h1>{content.h1}</h1>
            <p className="lead"><CopyLine text={content.heroText} /></p>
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
              <p className="price-hero__note">价格以美元结算，额度当月用不完不累计。</p>
            </div>
          </div>
        </section>

        <section id="plans" className="price-plans" aria-label="方案">
          <div className="container">
            <div className="pricing-grid">
              <PlanCard plan={FREE} />
              <PlanCard plan={billing === "monthly" ? PRO_MONTHLY : PRO_YEARLY} />
              <PlanCard plan={PACK} />
            </div>
          </div>
        </section>

        <div className="container">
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

          <p className="trust-line">
            退款与取消写在<a href="/refunds/">退款说明</a>里；结账由支付服务商完成，卡号不进本站。
          </p>
        </div>
      </main>
      <SiteFooter config={undefined} />
    </div>
  );
}
