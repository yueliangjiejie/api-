import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import { CopyLine } from "../site/CopyText";
import { SignInQuietLink } from "../tools/SignInQuietLink";
import { PricingLadder, type LadderContent, type LadderData } from "../tools/PricingLadder";

type PricingCta = { label: string; href: string; primary?: boolean; action?: string };

type PricingRow = { cells: string[]; recordKey?: string; status?: string; observedAt?: string };

type PricingTable = {
  caption?: string;
  columns: string[];
  rows: PricingRow[];
  lastCheckedAt?: string;
};

type PricingSection = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
  table?: PricingTable;
};

type PricingContent = {
  title: string;
  description: string;
  h1: string;
  heroText: string;
  ctas?: PricingCta[];
  sections: PricingSection[];
  faq: { question: string; answer: string }[];
};

// Contract (monetization/1.3): free = 计算器不限次 + 核价未登录每天 1 次、登录后
// 每月 30 次；一次性包 40/$5、250/$25（highlighted_tier_id）、1200/$100；
// 核价月卡 $15 / 450 次·月（年付 $150，合 $12.50/月）、核价工作室 $40 / 1300
// 次·月（年付 $400，合 $33.33/月）。Tier ids here match the ones the frozen
// copy's ctas name (plan-pack-40 …) so the page and the Worker's
// /api/pay/plan surface the same products.
const LADDER: LadderData = {
  sub: [
    { id: "plan-monthly", name: "核价月卡", credits: 450, monthlyUsd: 15, annualUsd: 150 },
    { id: "plan-studio", name: "核价工作室", credits: 1300, monthlyUsd: 40, annualUsd: 400 },
  ],
  packs: [
    { id: "plan-pack-40", name: "40 次核价", credits: 40, priceUsd: 5 },
    { id: "plan-pack-250", name: "250 次核价", credits: 250, priceUsd: 25, recommended: true },
    { id: "plan-pack-1200", name: "1200 次核价", credits: 1200, priceUsd: 100 },
  ],
};

// The contract's highlighted tier: the comparison table shades its row.
const RECOMMENDED_ROW = "plan-pack-250";

function ladderContent(items: { title: string; body: string }[] | undefined): LadderContent {
  const list = items ?? [];
  const byTitle = (t: string, at: number) => list.find((i) => i.title === t) ?? list[at];
  const free = byTitle("免费版", 0) ?? { title: "", body: "" };
  const packs = byTitle("一次性核价包", 1);
  const monthly = byTitle("核价月卡", 2);
  const studio = byTitle("核价工作室", 3);
  const subDetails: Record<string, string> = {};
  if (monthly?.body) subDetails["plan-monthly"] = monthly.body;
  if (studio?.body) subDetails["plan-studio"] = studio.body;
  return {
    free: { title: free.title, body: free.body },
    packsNote: packs?.body,
    subDetails,
  };
}

// /pricing/: the pricing sheet. The plan ladder is the protagonist — it sits
// directly under the page head; the sections follow in the array order the
// owner keeps (plans / billing FAQ / the comparison sheet, as frozen). Sales
// are paused for this site (lib/site-config.json publicSalesAllowed=false),
// so the ladder renders its approved figures with one honest 暂未开售 stamp
// and no checkout control; sign-in stays via the header account area and the
// hero's quiet sign-in link.
export function PricingPage(props: { content: unknown; config: any }) {
  const content = props.content as PricingContent;
  const config = props.config;
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);

  const primaryCta = content.ctas?.find((c) => c.primary);
  const loginCta = content.ctas?.find((c) => c.action === "google_login");

  return (
    <>
      <SiteHeader config={config} language={language} currentPath="/pricing/" />
      <main id="main">
        <div className="container">
          <section className="doc-hero" aria-labelledby="pricing-title">
            <h1 id="pricing-title">{content.h1}</h1>
            <p className="doc-hero__lede">
              <CopyLine text={content.heroText} />
            </p>
            <div className="doc-hero__links">
              {primaryCta ? (
                <a className="btn btn--primary" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              ) : null}
              {loginCta ? <SignInQuietLink label={loginCta.label} returnTo="/pricing/" /> : null}
            </div>
          </section>
        </div>

        {content.sections.map((section) => {
          if (section.id === "plans") {
            return (
              <section className="band band--paper" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="container band__reading">
                  <div className="section-head">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    {section.body ? (
                      <p className="lead">
                        <CopyLine text={section.body} />
                      </p>
                    ) : null}
                  </div>
                  <PricingLadder data={LADDER} content={ladderContent(section.items)} strings={strings.ladder} />
                  <p className="sales-note">
                    <span className="stamp stamp--grey">{strings.salesPausedStamp}</span>
                    <CopyLine text={strings.salesPausedNote} />
                  </p>
                </div>
              </section>
            );
          }
          if (section.id === "faq") {
            return (
              <section className="band band--faq" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="container band__reading">
                  <div className="section-head">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    {section.body ? (
                      <p className="lead">
                        <CopyLine text={section.body} />
                      </p>
                    ) : null}
                  </div>
                  <dl className="faq-list">
                    {content.faq.map((item) => (
                      <div className="faq-item" key={item.question}>
                        <dt>
                          <CopyLine text={item.question} />
                        </dt>
                        <dd>
                          <CopyLine text={item.answer} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>
            );
          }
          if (section.table) {
            const tbl = section.table;
            return (
              <section className="band band--paper" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
                <div className="container band__reading">
                  <div className="section-head">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    {section.body ? (
                      <p className="lead">
                        <CopyLine text={section.body} />
                      </p>
                    ) : null}
                  </div>
                  <figure className="snap-figure">
                    <div className="ss-scroll">
                      <table className="snap-table">
                        {tbl.caption ? <caption>{tbl.caption}</caption> : null}
                        <thead>
                          <tr>
                            {tbl.columns.map((col) => (
                              <th key={col} scope="col">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tbl.rows.map((row, ri) => (
                            <tr
                              key={ri}
                              className={row.recordKey === RECOMMENDED_ROW ? "snap-table__rec" : undefined}
                            >
                              {row.cells.map((cell, ci) => (
                                <td key={ci} data-label={tbl.columns[ci] ?? ""}>
                                  {ci === 0 ? <span className="cell-name">{cell}</span> : cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {tbl.lastCheckedAt ? (
                      <figcaption className="snap-figure__caption">
                        {strings.common.updated}{" "}
                        <time dateTime={tbl.lastCheckedAt}>{tbl.lastCheckedAt}</time>
                      </figcaption>
                    ) : null}
                  </figure>
                </div>
              </section>
            );
          }
          return (
            <section className="band" id={section.id} aria-labelledby={`${section.id}-title`} key={section.id}>
              <div className="container band__reading">
                <div className="section-head">
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                  {section.body ? (
                    <p className="lead">
                      <CopyLine text={section.body} />
                    </p>
                  ) : null}
                </div>
                {section.items?.length ? (
                  <ul className="copy-points">
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <strong>{item.title}</strong>
                        {" — "}
                        <CopyLine text={item.body} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          );
        })}

        <div className="container">
          <div className="band__end">
            <a className="quiet-link" href="/#tool">
              {strings.common.backToTool}
            </a>
          </div>
        </div>
      </main>
      <SiteFooter config={config} language={language} />
    </>
  );
}
