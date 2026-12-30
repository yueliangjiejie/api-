import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import { CopyLine } from "../site/CopyText";

type GuideItem = { title: string; body: string };
type GuideSection = {
  id: string;
  title: string;
  body?: string;
  items?: GuideItem[];
  steps?: GuideItem[];
  table?: {
    caption: string;
    columns: string[];
    rows: { cells: string[] }[];
    lastCheckedAt?: string;
  };
  image?: { src: string; alt: string; credit: string; sourceUrl?: string };
};
type GuideContent = {
  title: string;
  description: string;
  h1: string;
  heroText: string;
  sections: GuideSection[];
  faq: { question: string; answer: string }[];
};

// /what-is-api-aggregator/: the plain-language guide. One idea carries it —
// the aggregator is a forwarding-and-billing layer, so everything on the page
// reads like a checked ledger row: definitions as cards, the direct-vs-aggro
// sheet as a real table, method as numbered steps beside the calculator photo.
export function WhatIsPage(props: { content: unknown; config: any }) {
  const content = props.content as GuideContent;
  const config = props.config;
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);

  const faqSection = content.sections.find((s) => s.id === "faq");
  const beforeFaq = content.sections.filter((s) => s.id !== "faq");

  return (
    <>
      <SiteHeader config={config} language={language} currentPath="/what-is-api-aggregator/" />
      <main id="main">
        <div className="container">
          <section className="doc-hero" aria-labelledby="whatis-title">
            <h1 id="whatis-title">{content.h1}</h1>
            <p className="doc-hero__lede">
              <CopyLine text={content.heroText} />
            </p>
          </section>
        </div>

        {beforeFaq.map((s) => (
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

              {s.id === "price-check-method" ? (
                <div className="split-75">
                  <div className="split-75__main">
                    <ol className="steps-list steps-plain">
                      {s.steps?.map((step) => (
                        <li key={step.title} className="step">
                          <strong>{step.title}</strong>
                          <p>
                            <CopyLine text={step.body} />
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {s.image ? (
                    <figure className="split-75__aside media-card">
                      <img src={s.image.src} alt={s.image.alt} loading="lazy" />
                      <figcaption>
                        {s.image.credit}
                        {s.image.sourceUrl ? (
                          <>
                            {" · "}
                            <a href={s.image.sourceUrl} target="_blank" rel="noopener noreferrer">
                              {strings.common.readSource}
                            </a>
                          </>
                        ) : null}
                      </figcaption>
                    </figure>
                  ) : null}
                </div>
              ) : s.table ? (
                <>
                  {s.items?.length ? (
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
                  <figure className="snap-figure">
                    <div className="ss-scroll">
                      <table className="snap-table">
                        <caption>{s.table.caption}</caption>
                        <thead>
                          <tr>
                            {s.table.columns.map((col) => (
                              <th key={col} scope="col">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {s.table.rows.map((row, ri) => (
                            <tr key={ri}>
                              {row.cells.map((cell, ci) =>
                                ci === 0 ? (
                                  <th key={ci} scope="row">
                                    {cell}
                                  </th>
                                ) : (
                                  <td key={ci} data-label={s.table!.columns[ci]}>
                                    {cell}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {s.table.lastCheckedAt ? (
                      <figcaption className="snap-figure__caption">
                        {strings.bill.checkedAll}{" "}
                        <time dateTime={s.table.lastCheckedAt}>{s.table.lastCheckedAt}</time>
                      </figcaption>
                    ) : null}
                  </figure>
                </>
              ) : s.id === "who-suits" ? (
                <ul className="def-grid">
                  {s.items?.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p>
                        <CopyLine text={item.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              ) : s.id === "when-not-to-use" ? (
                <ul className="not-list">
                  {s.items?.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p>
                        <CopyLine text={item.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="point-list">
                  {s.items?.map((item) => (
                    <li key={item.title} className="point">
                      <strong>{item.title}</strong>
                      <p>
                        <CopyLine text={item.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}

        {faqSection ? (
          <section className="band band--faq" id="faq" aria-labelledby="faq-title">
            <div className="container band__reading">
              <div className="section-head">
                <h2 id="faq-title">{faqSection.title}</h2>
                {faqSection.body ? (
                  <p className="lead">
                    <CopyLine text={faqSection.body} />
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
              <div className="band__end">
                <a className="quiet-link" href="/#tool">
                  {strings.common.backToTool}
                </a>
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} language={language} />
    </>
  );
}
