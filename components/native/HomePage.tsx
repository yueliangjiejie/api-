import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import BillDesk from "../tools/BillDesk";
import { uiStringsFor } from "../../lib/ui-strings";
import { HOME_TABLE_LAST_CHECKED } from "../../lib/price-data";
import { CopyLine } from "../site/CopyText";

type HomeCta = { label: string; href: string };

type HomeSection = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
  steps?: { title: string; body: string }[];
  table?: {
    caption: string;
    columns: string[];
    rows: { cells: string[]; sourceUrl?: string }[];
    lastCheckedAt?: string;
  };
};

type HomeContent = {
  title: string;
  description: string;
  heroText: string;
  sections: HomeSection[];
  ctas?: { primary?: HomeCta; quiet?: HomeCta[] };
  faq: { question: string; answer: string }[];
  hero?: { src: string; alt: string; credit?: string; sourceUrl?: string };
};

export default function HomePage(props: { content: unknown; config: any }) {
  const content = props.content as HomeContent;
  const config = props.config;
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);

  const primaryCta = content.ctas?.primary;
  const quietCtas = content.ctas?.quiet ?? [];
  const faqSection = content.sections.find((s) => s.id === "faq");
  const bodySections = content.sections.filter((s) => s.id !== "faq");
  const hasStart = bodySections.some((s) => s.id === "start");

  return (
    <>
      <SiteHeader config={config} language={language} currentPath="/" />
      <main id="main">
        <div className="open">
          {/* 首屏只有一行宋体标题和工具本身：无导语、无徽章、无图。 */}
          <section className="hero">
            <h1>{content.title}</h1>
          </section>

      <section className="band band--tool" id="tool" aria-label={strings.bill.title}>
        <div className="container">
          <BillDesk strings={strings.bill} />
        </div>
      </section>

      {/* 短答案在工具下面：一行导语，不带按钮。 */}
      <section className="intro-band intro-band--solo">
        <div className="container">
          <p className="hero__lede"><CopyLine text={content.heroText} /></p>
        </div>
      </section>

      {bodySections.map((s) =>
        s.id === "start" ? (
          // 结尾动作：工具自己的动词，回本页计算器。
          <section className="band band--end" key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="container band__reading">
              <div className="section-head">
                <h2 id={`${s.id}-title`}>{s.title}</h2>
              </div>
              {s.body ? <p className="band-body"><CopyLine text={s.body} /></p> : null}
              {primaryCta || quietCtas.length > 0 ? (
                <div className="end-actions">
                  {primaryCta ? (
                    <a className="btn btn--primary" href="#tool">
                      {primaryCta.label}
                    </a>
                  ) : null}
                  {quietCtas.map((cta) => (
                    <a key={cta.href} className="quiet-link" href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : s.id === "why-check-dates" && content.hero?.src ? (
          // 为什么核对日期：7/5 分栏，正文 + 一张属于这一段的实拍。
          <section className="band" key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="container">
              <div className="split-75">
                <div className="split-75__main">
                  <div className="section-head">
                    <h2 id={`${s.id}-title`}>{s.title}</h2>
                  </div>
                  {s.body ? <p className="band-body"><CopyLine text={s.body} /></p> : null}
                  {s.items ? (
                    <ul className="point-list">
                      {s.items.map((item) => (
                        <li key={item.title}>
                          <strong>{item.title}</strong>
                          <p><CopyLine text={item.body} /></p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <aside className="split-75__aside">
                  <figure className="media-card">
                    <img src={content.hero.src} alt={content.hero.alt} loading="lazy" />
                    <figcaption>
                      {content.hero.credit
                        ? `${content.hero.alt}（图：${content.hero.credit}）`
                        : content.hero.alt}
                    </figcaption>
                  </figure>
                </aside>
              </div>
            </div>
          </section>
        ) : s.table ? (
          // 带核对日期的价格快照：真表格，数字右对齐，状态列盖章。
          <section className="band" key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="container band__reading">
              <div className="section-head">
                <h2 id={`${s.id}-title`}>{s.title}</h2>
              </div>
              {s.body ? <p className="band-body"><CopyLine text={s.body} /></p> : null}
              {s.items ? (
                <ul className="point-list">
                  {s.items.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p><CopyLine text={item.body} /></p>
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
                        {s.table.columns.map((col, i) => (
                          <th key={col} scope="col" className={i >= 2 && i <= 4 ? "num" : undefined}>
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row, ri) => {
                        const statusIdx = s.table!.columns.length - 1;
                        const unverified = (row.cells[statusIdx] ?? "") !== "working";
                        return (
                          <tr key={ri} className={unverified ? "is-unverified" : undefined}>
                            {row.cells.map((cell, ci) => {
                              if (ci === 0) {
                                return (
                                  <td key={ci} data-label={s.table!.columns[ci]}>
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
                              if (ci === statusIdx) {
                                return (
                                  <td key={ci} data-label={s.table!.columns[ci]}>
                                    <span className={unverified ? "stamp stamp--grey" : "stamp"}>
                                      {unverified ? strings.bill.unverified : strings.bill.stampOk}
                                    </span>
                                  </td>
                                );
                              }
                              return (
                                <td
                                  key={ci}
                                  data-label={s.table!.columns[ci]}
                                  className={ci >= 2 && ci <= 4 ? "num" : undefined}
                                >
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
                  <time dateTime={s.table.lastCheckedAt ?? HOME_TABLE_LAST_CHECKED}>
                    {s.table.lastCheckedAt ?? HOME_TABLE_LAST_CHECKED}
                  </time>
                </figcaption>
              </figure>
            </div>
          </section>
        ) : (
          <section className="band" key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="container band__reading">
              <div className="section-head">
                <h2 id={`${s.id}-title`}>{s.title}</h2>
              </div>
              {s.body ? <p className="band-body"><CopyLine text={s.body} /></p> : null}
              {s.steps ? (
                <ol className="steps-list">
                  {s.steps.map((step) => (
                    <li key={step.title} className="step">
                      <strong>{step.title}</strong>
                      <p><CopyLine text={step.body} /></p>
                    </li>
                  ))}
                </ol>
              ) : s.items ? (
                <ul className="point-list">
                  {s.items.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p><CopyLine text={item.body} /></p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        ),
      )}

      {/* 问答：单列，问句加重，靠间距分隔。 */}
      <section className="band band--faq" id="faq" aria-labelledby="faq-title">
        <div className="container band__reading">
          <div className="section-head">
            <h2 id="faq-title">{faqSection?.title ?? strings.faqTitle}</h2>
          </div>
          <dl className="faq-list">
            {content.faq.map((item) => (
              <div className="faq-item" key={item.question}>
                <dt><CopyLine text={item.question} /></dt>
                <dd><CopyLine text={item.answer} /></dd>
              </div>
            ))}
          </dl>
          {!hasStart && (primaryCta || quietCtas.length > 0) ? (
            <div className="end-actions">
              {primaryCta ? (
                <a className="btn btn--primary" href="#tool" aria-label={primaryCta.label}>
                  {primaryCta.label}
                </a>
              ) : null}
              {quietCtas.map((cta) => (
                <a key={cta.href} className="quiet-link" href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </section>
        </div>
      </main>
      <SiteFooter config={config} language={language} />
    </>
  );
}
