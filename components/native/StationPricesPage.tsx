import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { CopyLine, CopyText } from "../site/CopyText";
import { siteStringsFor } from "../../lib/site-strings";
import { BillDesk } from "../tools/BillDesk";
import { uiStringsFor } from "../../lib/ui-strings";
import { PRICES, STATIONS, TOKEN_MODELS, formatUnitPrice, type PriceRow } from "../../lib/price-data";
import rawContent from "../../content/station-prices.json";

type StationSection = { id?: string; title?: string; body?: string; items?: unknown[] };

type StationPricesContent = {
  h1?: string;
  title?: string;
  heroText?: string;
  ctas?: { label?: string; href?: string }[];
  sections?: StationSection[];
  faq?: { question?: string; answer?: string }[];
};

const content = rawContent as StationPricesContent;
const sections = (content.sections ?? []).filter((sec) => sec.title || sec.body);
const modelNames = new Map(TOKEN_MODELS.map((m) => [m.id, m.name] as const));
const lastCheckedAt = PRICES.reduce((max, row) => (row.checkedAt > max ? row.checkedAt : max), "");

function itemText(item: unknown): { title?: string; body?: string } {
  if (typeof item === "string") return { body: item };
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    const title = typeof o.title === "string" ? o.title : typeof o.label === "string" ? o.label : undefined;
    const body = typeof o.body === "string" ? o.body : undefined;
    return { title, body };
  }
  return {};
}

function priceCell(row: PriceRow): string {
  if (row.kind === "tokens") {
    return `${formatUnitPrice(row.inPerM, row.currency)} 输入 / ${formatUnitPrice(row.outPerM, row.currency)} 输出（每百万 token）`;
  }
  return `${formatUnitPrice(row.perUnit, row.currency)} / ${row.unit}`;
}

function StationTable() {
  return (
    <div className="ss-scroll">
      <table className="bill-table">
        <caption className="sr-only">已核价站点状态表：每家单价、状态、核对日期与出处</caption>
        <thead>
          <tr>
            <th scope="col">模型</th>
            <th scope="col">站点</th>
            <th scope="col">单价</th>
            <th scope="col">状态</th>
            <th scope="col">核对日期</th>
            <th scope="col">出处</th>
          </tr>
        </thead>
        <tbody>
          {PRICES.map((row, i) => {
            const station = STATIONS[row.siteId];
            return (
              <tr key={`${row.siteId}-${row.modelId}-${i}`} id={`row-${row.siteId}-${row.modelId}`}>
                <th scope="row">{modelNames.get(row.modelId) ?? row.modelId}</th>
                <td>{station?.name ?? row.siteId}</td>
                <td>
                  {row.verified ? (
                    <span className="bill-amount">{priceCell(row)}</span>
                  ) : (
                    <span className="tag tag--muted">未核对</span>
                  )}
                  {row.note ? <span className="bill-note">{row.note}</span> : null}
                </td>
                <td>
                  {row.verified ? (
                    <span className="tag">正常</span>
                  ) : (
                    <span className="tag tag--muted">未核对</span>
                  )}
                </td>
                <td>
                  <time dateTime={row.checkedAt}>{row.checkedAt}</time>
                </td>
                <td>
                  <a className="quiet-link" href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                    出处
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// /station-prices/: the station-by-station price and status sheet, built from
// the packed ledger in lib/price-data.ts and the home's own bill desk.
export function StationPricesPage() {
  const s = siteStringsFor("zh");
  const cta = content.ctas?.[0];

  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="container doc-hero">
          <h1>{content.h1 ?? content.title}</h1>
          {content.heroText ? (
            <p className="doc-lede">
              <CopyLine text={content.heroText} />
            </p>
          ) : null}
          {cta ? (
            <p className="doc-cta">
              <a className="btn btn--primary" href={cta.href ?? "#verified-stations"}>
                {cta.label}
              </a>
            </p>
          ) : null}
          <p className="doc-updated">
            最后核对 <time dateTime={lastCheckedAt}>{lastCheckedAt}</time>
          </p>
        </div>
        <div className="container doc-shell">
          <nav className="doc-toc" aria-label={s.doc.onThisPage}>
            <p className="doc-toc__title">{s.doc.onThisPage}</p>
            <ul>
              {sections.map((sec, i) => (
                <li key={sec.id ?? i}>
                  <a href={`#${sec.id ?? `s${i + 1}`}`}>{sec.title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="doc-body">
            {sections.map((sec, i) => (
              <section id={sec.id ?? `s${i + 1}`} key={sec.id ?? i} className="doc-section">
                {sec.title ? <h2>{sec.title}</h2> : null}
                <CopyText text={sec.body} className="doc-prose" />
                {sec.items?.length ? (
                  <ul className="doc-list">
                    {sec.items.map((raw, j) => {
                      const item = itemText(raw);
                      return (
                        <li key={j}>
                          {item.title ? <strong>{item.title}</strong> : null}
                          {item.title && item.body ? "：" : null}
                          {item.body ? <CopyText text={item.body} className="doc-item-text" /> : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {sec.id === "verified-stations" ? <StationTable /> : null}
                {sec.id === "calculate" ? <BillDesk strings={uiStringsFor("zh")} /> : null}
              </section>
            ))}
            {content.faq?.length ? (
              <section className="doc-section doc-faq" id="faq">
                <h2>{s.doc.faq}</h2>
                <dl>
                  {content.faq.map((q, i) => (
                    <div key={i} className="qa">
                      <dt>{q.question}</dt>
                      <dd>
                        <CopyText text={q.answer} className="doc-item-text" />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
            <p className="doc-back">
              <a href="/#tool">{s.doc.backToBill}</a>
            </p>
            <p className="doc-back">
              相关页：<a href="/compare/">中转站对比</a>——已核价的单价、状态与核对日期并排。
            </p>
            <p className="doc-back">
              相关页：<a href="/shutdowns/">跑路名单</a>——2024–2026 公开记录的关停与失联事件汇总。
            </p>
            <p className="doc-contact">
              <a href="/contact/">{s.doc.contactLink}</a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
