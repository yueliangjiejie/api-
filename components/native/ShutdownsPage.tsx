import shutdowns from "../../content/shutdowns.json";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import { CopyLine, CopyText } from "../site/CopyText";
import { ShutdownLookup } from "../tools/ShutdownLookup";

type Cta = { label: string; href: string; primary?: boolean };
type Item = { title: string; body: string };
type Section = {
  id: string;
  title: string;
  body?: string;
  items?: Item[];
  steps?: Item[];
  table?: {
    caption: string;
    columns: string[];
    rows: { cells: string[]; status?: string; observedAt?: string }[];
    lastCheckedAt?: string;
  };
};
type ShutdownsContent = {
  title: string;
  h1?: string;
  heroText: string;
  ctas?: Cta[];
  sections: Section[];
  faq: { question: string; answer: string }[];
};

// /shutdowns/: the public record of API proxy station shutdowns, over
// content/shutdowns.json. Own composition: the recording rules and their
// field table first, then the 查记录 lookup over the confirmed-records
// dataset (honest empty state until a first confirmed record), then what
// protects a buyer, then the questions, ending back at the lookup.
export function ShutdownsPage(props: { content: unknown; config: any }) {
  const content = (props.content ?? shutdowns) as unknown as ShutdownsContent;
  const config = props.config;
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);
  const byId = new Map(content.sections.map((s) => [s.id, s]));
  const criteria = byId.get("criteria");
  const confirmed = byId.get("confirmed");
  const protect = byId.get("protect");
  const primaryCta = content.ctas?.find((c) => c.primary);
  const quietCtas = (content.ctas ?? []).filter((c) => !c.primary);

  return (
    <>
      <SiteHeader config={config} language={language} currentPath="/shutdowns/" />
      <main id="main">
        <article>
          <div className="container">
            <section className="doc-hero" aria-labelledby="shutdowns-title">
              <h1 id="shutdowns-title">{content.h1 ?? content.title}</h1>
              <p className="doc-hero__lede">
                <CopyLine text={content.heroText} />
              </p>
              <div className="doc-hero__links">
                {primaryCta ? (
                  <a key={primaryCta.href} className="btn btn--primary" href={primaryCta.href}>
                    <CopyLine text={primaryCta.label} />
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

          {criteria ? (
            <div className="band band--paper">
              <div className="container">
                <section id="criteria" aria-labelledby="criteria-title">
                  <div className="section-head">
                    <h2 id="criteria-title">{criteria.title}</h2>
                    <p className="lead">
                      <CopyLine text={criteria.body ?? ""} />
                    </p>
                  </div>
                  {criteria.items?.length ? (
                    <ul className="point-list">
                      {criteria.items.map((item) => (
                        <li key={item.title}>
                          <h3>{item.title}</h3>
                          <p>
                            <CopyLine text={item.body} />
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {criteria.table ? (
                    <figure className="snap-figure">
                      <div className="ss-scroll">
                        <table className="snap-table">
                          <caption>{criteria.table.caption}</caption>
                          <thead>
                            <tr>
                              {criteria.table.columns.map((col) => (
                                <th key={col} scope="col">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {criteria.table.rows.map((row, ri) => (
                              <tr key={ri}>
                                {row.cells.map((cell, ci) =>
                                  ci === 0 ? (
                                    <th key={ci} scope="row">
                                      {cell}
                                    </th>
                                  ) : (
                                    <td key={ci} data-label={criteria.table!.columns[ci]}>
                                      {cell}
                                    </td>
                                  ),
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {criteria.table.lastCheckedAt ? (
                        <figcaption className="snap-figure__caption">
                          {strings.bill.checkedAll}{" "}
                          <time dateTime={criteria.table.lastCheckedAt}>
                            {criteria.table.lastCheckedAt}
                          </time>
                        </figcaption>
                      ) : null}
                    </figure>
                  ) : null}
                </section>
              </div>
            </div>
          ) : null}

          {confirmed ? (
            <div className="band">
              <div className="container">
                <section id="confirmed" aria-labelledby="confirmed-title">
                  <div className="section-head">
                    <h2 id="confirmed-title">{confirmed.title}</h2>
                    <p className="lead">
                      <CopyLine text={confirmed.body ?? ""} />
                    </p>
                  </div>
                  <ShutdownLookup strings={strings.shutdownLookup} />
                </section>
              </div>
            </div>
          ) : null}

          {protect ? (
            <div className="band band--paper">
              <div className="container">
                <section id="protect" aria-labelledby="protect-title">
                  <div className="section-head">
                    <h2 id="protect-title">{protect.title}</h2>
                    <p className="lead">
                      <CopyLine text={protect.body ?? ""} />
                    </p>
                  </div>
                  {protect.steps?.length ? (
                    <ol className="steps-list steps-plain">
                      {protect.steps.map((step) => (
                        <li key={step.title} className="step">
                          <strong>{step.title}</strong>
                          <p>
                            <CopyLine text={step.body} />
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </section>
              </div>
            </div>
          ) : null}

          <div className="band">
            <div className="container">
              <section id="faq" aria-labelledby="shutdowns-faq-title">
                <div className="section-head">
                  <h2 id="shutdowns-faq-title">{strings.faqTitle}</h2>
                </div>
                <dl className="faq-list">
                  {content.faq.map((item) => (
                    <div key={item.question} className="faq-item">
                      <dt>
                        <CopyLine text={item.question} />
                      </dt>
                      <dd>
                        <CopyText text={item.answer} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
              <div className="band__end">
                <a className="quiet-link" href="#confirmed">
                  {strings.shutdownLookup.backToLookup}
                </a>
              </div>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter config={config} language={language} />
    </>
  );
}
