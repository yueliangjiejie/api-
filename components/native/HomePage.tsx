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
    .map((p, i) => <p key={i}>{p}</p>);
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

export function HomePage({ content, config }: PageProps) {
  const language = config?.language ?? "zh";
  const strings = uiStringsFor(language);
  const sections: any[] = content?.sections ?? [];
  const faq: any[] = content?.faq ?? [];
  const ctas: any[] = content?.ctas ?? [];
  const faqSection = sections.find((s: any) => s.id === "faq");
  const bodySections = sections.filter((s: any) => s.id !== "faq");

  return (
    <div className="site">
      <SiteHeader config={config} language={language} currentPath="/" />
      <main id="main">
        <div className="container open">
          <section className="hero" aria-labelledby="page-title">
            <h1 id="page-title">{content?.h1 ?? content?.title}</h1>
            {ctas.length ? (
              <p className="hero__links">
                {ctas.slice(0, 3).map((cta: any, i: number) => {
                  const label = cta?.label ?? cta?.text;
                  const href = cta?.href ?? "#tool";
                  return (
                    <a key={i} className="quiet-link" href={href}>
                      {label}
                    </a>
                  );
                })}
              </p>
            ) : null}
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
              <p className="band__end">
                <a className="quiet-link" href="#tool">
                  {strings.common.backToTool}
                </a>
              </p>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} language={language} />
    </div>
  );
}
