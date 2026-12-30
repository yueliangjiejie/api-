import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import { CopyLine } from "../site/CopyText";

type CompareCta = { label: string; href: string; primary?: boolean };

type CompareTable = {
  caption: string;
  columns: string[];
  rows: { cells: string[]; status?: string; observedAt?: string; sourceUrl?: string }[];
  lastCheckedAt?: string;
};

type CompareSection = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
  table?: CompareTable;
};

type CompareContent = {
  title: string;
  description: string;
  h1: string;
  heroText: string;
  ctas?: CompareCta[];
  sections: CompareSection[];
  faq: { question: string; answer: string }[];
};

// /compare/: the side-by-side sheet. The table is the protagonist — it sits
// directly under the page head; status cells render as the site's own stamps
// (已核对 / 未核对), every row's source a link, dates set once beside the table.
export function ComparePage(props: { content: unknown; config: any }) {
  const content = props.content as CompareContent;
  const config = props.config;
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);

  const tableSection = content.sections.find((s) => s.table);
  const tbl = tableSection?.table;
  const proseSections = content.sections.filter((s) => !s.table);
  const primaryCta = content.ctas?.find((c) => c.primary);
  const quietCtas = content.ctas?.filter((c) => !c.primary) ?? [];
  const dateIdx = tbl ? tbl.columns.indexOf("核对日期") : -1;
  const statusIdx = tbl ? tbl.columns.length - 1 : -1;

  return (
    <>
      <SiteHeader config={config} language={language} currentPath="/compare/" />
      <main id="main">
        <div className="container">
          <section className="doc-hero" aria-labelledby="compare-title">
            <h1 id="compare-title">{content.h1}</h1>
            <p className="doc-hero__lede">
              <CopyLine text={content.heroText} />
            </p>
            <div className="doc-hero__links">
              {primaryCta ? (
                <a className="btn btn--primary" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              ) : null}
              {quietCtas.map((cta) => (
                <a key={cta.href} className="quiet-link" href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </div>
          </section>
        </div>

        {tableSection && tbl ? (
          <section className="band band--paper" id={tableSection.id} aria-labelledby="compare-table-title">
            <div className="container band__reading">
              <div className="section-head">
                <h2 id="compare-table-title">{tableSection.title}</h2>
                {tableSection.body ? (
                  <p className="lead">
                    <CopyLine text={tableSection.body} />
                  </p>
                ) : null}
              </div>
              <figure className="snap-figure">
                <div className="ss-scroll">
                  <table className="snap-table">
                    <caption>{tbl.caption}</caption>
                    <thead>
                      <tr>
                        {tbl.columns.map((col, i) => (
                          <th key={col} scope="col" className={i === dateIdx ? "num" : undefined}>
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => {
                        const ok = (row.status ?? row.cells[statusIdx] ?? "") === "working";
                        return (
                          <tr key={ri} className={ok ? undefined : "is-unverified"}>
                            {row.cells.map((cell, ci) => {
                              if (ci === statusIdx) {
                                return (
                                  <td key={ci} data-label={tbl.columns[ci]}>
                                    <span className={ok ? "stamp" : "stamp stamp--grey"}>
                                      {ok ? strings.bill.stampOk : strings.bill.unverified}
                                    </span>
                                  </td>
                                );
                              }
                              if (ci === 0) {
                                return (
                                  <td key={ci} data-label={tbl.columns[ci]}>
                                    <span className="cell-name">{cell}</span>
                                    {row.sourceUrl ? (
                                      <a
                                        className="src-link"
                                        href={row.sourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        {strings.common.readSource}
                                      </a>
                                    ) : null}
                                  </td>
                                );
                              }
                              if (ci === dateIdx) {
                                return (
                                  <td key={ci} data-label={tbl.columns[ci]} className="num">
                                    <time dateTime={cell}>{cell}</time>
                                  </td>
                                );
                              }
                              return (
                                <td key={ci} data-label={tbl.columns[ci]}>
                                  {cell}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <figcaption className="snap-figure__caption">
                  {strings.bill.checkedAll}{" "}
                  <time dateTime={tbl.lastCheckedAt}>{tbl.lastCheckedAt}</time>
                </figcaption>
              </figure>
            </div>
          </section>
        ) : null}

        {proseSections.map((s) => (
          <section className="band" key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="container band__reading">
              <div className="section-head">
                <h2 id={`${s.id}-title`}>{s.title}</h2>
                {s.body ? (
                  <p className="lead">
                    <CopyLine text={s.body} />
                  </p>
                ) : null}
              </div>
              {s.items ? (
                <ul className="point-list">
                  {s.items.map((item) => (
                    <li key={item.title} className="point">
                      <strong>{item.title}</strong>
                      <p>
                        <CopyLine text={item.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.id === "next-step" && primaryCta ? (
                <div className="end-actions">
                  <a className="btn btn--primary" href={primaryCta.href}>
                    {primaryCta.label}
                  </a>
                </div>
              ) : null}
            </div>
          </section>
        ))}

        <section className="band band--faq" id="faq" aria-labelledby="compare-faq-title">
          <div className="container band__reading">
            <div className="section-head">
              <h2 id="compare-faq-title">{strings.faqTitle}</h2>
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
      </main>
      <SiteFooter config={config} language={language} />
    </>
  );
}
