import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { CopyText, CopyLine } from "../site/CopyText";
import { BillDesk } from "../tools/BillDesk";
import { MediaBill } from "../tools/MediaBill";
import { ModelCatalog } from "../tools/ModelCatalog";
import { PriceCheck } from "../tools/PriceCheck";
import { PriceFinder } from "../tools/PriceFinder";
import { MegapixelFold } from "../tools/MegapixelFold";
import { uiStringsFor } from "../../lib/ui-strings";
import { finderUiStrings, foldUiStrings } from "../../lib/ui-strings-extra";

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
    <dl className="point-list">
      {items.map((raw, i) => {
        const item = itemText(raw);
        return (
          <div className="point" key={i}>
            {item.title ? <dt>{item.title}</dt> : null}
            <dd><CopyLine text={item.body} /></dd>
          </div>
        );
      })}
    </dl>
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
  const toolSection = sections.find((x: any) => x.id === "tool");
  const rest = sections.filter((x: any) => x.id !== "tool");

  return (
    <div className="site">
      <SiteHeader config={config} language={language} currentPath="/" />
      <main id="main">
        <div className="container open">
          <section className="hero" aria-labelledby="page-title">
            <h1 id="page-title">{content?.h1 ?? content?.title}</h1>
            <figure className="hero__figure">
              <img
                src="/images/hero-bill.png"
                alt="压暗的对账单照片：几家站并排的月账单，右端多出来的一截标着差额"
                width={960}
                height={720}
              />
              <figcaption>当晚打出来的单子：一列一家，最右一截是差额。</figcaption>
            </figure>
            {content?.heroText ? (
              <p className="hero__lede">
                <CopyLine text={content.heroText} />
              </p>
            ) : null}
            {ctas.length ? (
              <p className="hero__links">
                {ctas.slice(0, 3).map((cta: any, i2: number) => (
                  <a key={i2} className="quiet-link" href={cta?.href ?? "#tool"}>
                    {cta?.label ?? cta?.text}
                  </a>
                ))}
              </p>
            ) : null}
          </section>

          {toolSection ? (
            <section className="band band--tool" id="tool" aria-labelledby="tool-title">
              <SectionHead id="tool" title={toolSection.title} />
              <div className="desks">
                <BillDesk strings={strings} />
                <MediaBill strings={strings} />
              </div>
              {toolSection.items?.length ? <PointList items={toolSection.items} /> : null}
                {toolSection.body ? <p className="tool-note"><CopyLine text={toolSection.body} /></p> : null}
            </section>
          ) : null}
        </div>

        <ModelCatalog />

        {rest.map((s: any) => {
          if (s.id === "example") {
            const table = s.table ?? {};
            const columns: string[] = (table.columns ?? table.headers ?? []).map((c: any) =>
              typeof c === "string" ? c : c?.label ?? c?.title ?? ""
            );
            const rows = (table.rows ?? []).map((r: any) =>
              Array.isArray(r) ? { cells: r.map((c: any) => String(c)) } : { cells: (r.cells ?? []).map((c: any) => String(c)) }
            );
            return (
              <section className="band" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
                <div className="container">
                  <SectionHead id={s.id} title={s.title} body={s.body} />
                  <PriceFinder
                    columns={columns}
                    rows={rows}
                    checkedAt={table.lastCheckedAt ?? null}
                    strings={finderUiStrings(language)}
                  />
                  <MegapixelFold strings={foldUiStrings(language)} />
                  {s.items?.length ? <PointList items={s.items} /> : null}
                </div>
              </section>
            );
          }

          if (s.id === "data-freshness") {
            return (
              <section className="band band--fresh" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
                <div className="container">
                  <SectionHead id={s.id} title={s.title} body={s.body} />
                  {s.items?.length ? <PointList items={s.items} /> : null}
                  <PriceCheck strings={strings} />
                </div>
              </section>
            );
          }

          if (s.id === "closing") {
            return (
              <section className="band band--closing" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
                <div className="container closing">
                  <h2 id={`${s.id}-title`}>{s.title}</h2>
                  <CopyText text={s.body} className="lead" />
                  <a className="btn btn--primary" href="#tool">
                    算我的月账单
                  </a>
                </div>
              </section>
            );
          }

          return (
            <section className="band" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
              <div className="container band__reading">
                <SectionHead id={s.id} title={s.title} body={s.body} />
                {s.items?.length ? <PointList items={s.items} /> : null}
              </div>
            </section>
          );
        })}

        {faq.length ? (
          <section className="band band--faq" id="faq" aria-labelledby="faq-title">
            <div className="container band__reading">
              <h2 id="faq-title">{strings.faqTitle}</h2>
              <dl className="faq-list">
                {faq.map((f: any, i: number) => (
                  <div className="faq-item" key={i}>
                    <dt>{f.question}</dt>
                    <dd><CopyLine text={f.answer} /></dd>
                  </div>
                ))}
              </dl>
              <p className="band__end">
                <a className="quiet-link" href="#tool">
                  回到对账台，把用量填进去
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
