import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { CopyLine } from "../site/CopyText";
import BillDesk from "../tools/BillDesk";
import { uiStringsFor } from "../../lib/ui-strings";

type PageProps = { content: any; config: any };

function paragraphs(body?: string) {
  if (!body) return null;
  return String(body)
    .split(/\n{2,}/)
    .filter((p) => p.trim() !== "")
    .map((p, i) => (
      <p key={i}>
        <CopyLine text={p} />
      </p>
    ));
}

function itemText(item: any): { title?: string; body: string } {
  if (typeof item === "string") return { body: item };
  return { title: item?.title, body: item?.body ?? item?.text ?? "" };
}

function PointList({ items }: { items: any[] }) {
  return (
    <ul className="point-list">
      {items.map((raw: any, i: number) => {
        const item = itemText(raw);
        return (
          <li className="point" key={i}>
            {item.title ? <strong>{item.title}</strong> : null}
            <CopyLine text={item.body} />
          </li>
        );
      })}
    </ul>
  );
}

function StepsList({ steps }: { steps: any[] }) {
  return (
    <ol className="steps-list">
      {steps.map((raw: any, i: number) => {
        const item = itemText(raw);
        return (
          <li className="step" key={i}>
            {item.title ? <strong>{item.title}</strong> : null}
            <CopyLine text={item.body} />
          </li>
        );
      })}
    </ol>
  );
}

function SectionHead({ id, title, body }: { id: string; title?: string; body?: string }) {
  return (
    <div className="section-head">
      {title ? <h2 id={`${id}-title`}>{title}</h2> : null}
      {body ? <div className="lead">{paragraphs(body)}</div> : null}
    </div>
  );
}

/** One verified-snapshot table: source link beside each checked figure,
    the whole table's check date stated once under it. Unverified rows
    read grey with no numbers. On phones the rows restack as cards. */
function PriceTable({ table }: { table: any }) {
  if (!table?.rows?.length || !table?.columns?.length) return null;
  const cols: string[] = table.columns;
  return (
    <figure className="snap-table">
      <div className="ss-scroll">
        <table className="data-table snap-table__table">
          <caption>{table.caption}</caption>
          <thead>
            <tr>
              {cols.map((c, i) => (
                <th key={i} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row: any, r: number) => {
              const unverified = row.status && row.status !== "working";
              const linkIdx = Array.isArray(row.cells) ? row.cells.length - 2 : -1;
              return (
                <tr key={r} className={unverified ? "is-unverified" : undefined}>
                  {row.cells.map((cell: string, ci: number) => (
                    <td key={ci} data-label={cols[ci]}>
                      {ci === linkIdx && row.sourceUrl ? (
                        <>
                          {cell}{" "}
                          <a
                            className="src-link"
                            href={row.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            出处
                          </a>
                        </>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <figcaption>
          表中核对日期统一为{" "}
          <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time>
        </figcaption>
      ) : null}
    </figure>
  );
}

export function HomePage({ content, config }: PageProps) {
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);
  const sections: any[] = content?.sections ?? [];
  const faq: any[] = content?.faq ?? [];
  const ctas: any[] = content?.ctas ?? [];
  const faqSection = sections.find((s: any) => s.id === "faq");
  const bodySections = sections.filter((s: any) => s.id !== "faq");
  const primaryCta = ctas.find((c: any) => c?.primary && c?.label);
  const quietCtas = ctas.filter((c: any) => !c?.primary && c?.label && c?.href);

  return (
    <div className="site">
      <SiteHeader config={config} language={language} currentPath="/" />
      <main id="main">
        <div className="container open">
          <section className="hero" aria-labelledby="page-title">
            <h1 id="page-title">{content?.h1 ?? content?.title}</h1>
          </section>

          <section className="band band--tool" id="tool" aria-label={strings.bill.title}>
            <BillDesk strings={strings.bill} />
          </section>

          {content?.heroText ? (
            <div className="intro-band">
              <p className="hero__lede lead">
                <CopyLine text={content.heroText} />
              </p>
            </div>
          ) : null}
        </div>

        {bodySections.map((s: any) => (
          <section className="band" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="container band__reading">
              <SectionHead id={s.id} title={s.title} body={s.body} />
              {s.steps?.length ? <StepsList steps={s.steps} /> : null}
              {s.items?.length ? <PointList items={s.items} /> : null}
              {s.table?.rows?.length ? <PriceTable table={s.table} /> : null}
            </div>
          </section>
        ))}

        {faqSection || faq.length ? (
          <section className="band band--faq" id="faq" aria-labelledby="faq-title">
            <div className="container band__reading">
              <h2 id="faq-title">{faqSection?.title ?? strings.faqTitle}</h2>
              {faqSection?.body ? (
                <p className="lead">
                  <CopyLine text={faqSection.body} />
                </p>
              ) : null}
              <dl className="faq-list">
                {faq.map((f: any, i: number) => (
                  <div className="faq-item" key={i}>
                    <dt>{f.question}</dt>
                    <dd>
                      <CopyLine text={f.answer} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ) : null}

        {primaryCta || quietCtas.length ? (
          <section className="band band--end" aria-label={primaryCta?.label ?? strings.common.backToTool}>
            <div className="container band__reading">
              <div className="end-actions">
                {primaryCta ? (
                  <a className="btn btn--primary btn--wide" href="#tool">
                    {primaryCta.label}
                  </a>
                ) : null}
                {quietCtas.map((c: any, i: number) => (
                  <a key={i} className="quiet-link" href={c.href}>
                    {c.label}
                  </a>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} language={language} />
    </div>
  );
}
