import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { CopyText, CopyLine } from "../site/CopyText";
import { BillDesk } from "../tools/BillDesk";
import { MediaBill } from "../tools/MediaBill";
import { PriceCheck } from "../tools/PriceCheck";
import { PriceFinder } from "../tools/PriceFinder";
import { MegapixelFold } from "../tools/MegapixelFold";
import { uiStringsFor } from "../../lib/ui-strings";

import { EntryCta } from "../Paywall";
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
    <ul className="point-list">
      {items.map((raw, i) => {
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
            {ctas.length ? (
              <p className="hero__links">
                {ctas.slice(0, 3).map((cta: any, i2: number) => {
                  const label = cta?.label ?? cta?.text;
                  const href = cta?.href ?? "#tool";
                  return href === "/pricing/" ? (
                    <EntryCta key={i2} className="quiet-link" href={href}>
                      {label}
                    </EntryCta>
                  ) : (
                    <a key={i2} className="quiet-link" href={href}>
                      {label}
                    </a>
                  );
                })}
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

          {content?.heroText ? (
            <div className="intro-band">
              <p className="hero__lede lead">
                <CopyLine text={content.heroText} />
              </p>
              <figure className="hero__figure">
                <img
                  src="/images/hero-bill.png"
                  alt="压暗的对账单照片：几家站并排的月账单，右端多出来的一截标着差额"
                  width={960}
                  height={720}
                  loading="lazy"
                />
                <figcaption>当晚打出来的单子：一列一家，最右一截是差额。</figcaption>
              </figure>
            </div>
          ) : null}
        </div>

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

          if (s.id === "how-we-calc") {
            return (
              <section className="band" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
                <div className="container band__reading">
                  <SectionHead id={s.id} title={s.title} body={s.body} />
                  <figure
                    className="calc-figure"
                    role="img"
                    aria-label="算法示意：每月输入 token 乘输入单价，加上每月输出 token 乘输出单价，得月账单；月账单乘月数，得累计支出。"
                  >
                    <svg viewBox="0 0 760 170" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
                      <g fill="none" strokeWidth="1.5" stroke="currentColor">
                        <rect x="8" y="18" width="150" height="44" rx="8" />
                        <rect x="188" y="18" width="110" height="44" rx="8" />
                        <rect x="352" y="18" width="150" height="44" rx="8" />
                        <rect x="532" y="18" width="110" height="44" rx="8" />
                        <rect x="278" y="108" width="120" height="44" rx="8" />
                        <rect x="452" y="108" width="90" height="44" rx="8" />
                        <rect x="596" y="108" width="120" height="44" rx="8" />
                      </g>
                      <g fontSize="15" textAnchor="middle" fill="currentColor">
                        <text x="83" y="45">每月输入 token</text>
                        <text x="243" y="45">输入单价</text>
                        <text x="427" y="45">每月输出 token</text>
                        <text x="587" y="45">输出单价</text>
                        <text x="338" y="135">月账单</text>
                        <text x="497" y="135">月数</text>
                        <text x="656" y="135">累计支出</text>
                      </g>
                      <g fontSize="20" textAnchor="middle" fill="currentColor">
                        <text x="173" y="46">×</text>
                        <text x="325" y="46">＋</text>
                        <text x="509" y="46">×</text>
                        <text x="428" y="135">×</text>
                        <text x="571" y="135">＝</text>
                      </g>
                    </svg>
                  </figure>
                  {s.items?.length ? (
                    <div className="ss-scroll">
                      <table className="data-table calc-table">
                        <thead>
                          <tr>
                            <th scope="col">口径</th>
                            <th scope="col">怎么取数</th>
                            <th scope="col">出处与读数</th>
                          </tr>
                        </thead>
                        <tbody>
                          {s.items.map((item: { title?: string; body?: string; example?: string }, i: number) => (
                            <tr key={i}>
                              <th scope="row">{item.title}</th>
                              <td>{item.body ? <CopyLine text={item.body} /> : null}</td>
                              <td>{item.example ? <CopyLine text={item.example} /> : null}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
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
                  <figure className="closing-steps">
                    <ol aria-label="三步算出月账单">
                      <li><strong>填用量</strong>每月输入、输出 token 各一格</li>
                      <li><strong>选月数</strong>1、3、6 或 12 个月</li>
                      <li><strong>读账单</strong>逐家金额与差额并排放着</li>
                    </ol>
                  </figure>
                  <a className="btn btn--primary" href="#tool">
                    算我的月账单
                  </a>
                </div>
              </section>
            );
          }

          if (s.id === "limits") {
            return (
              <section className="band" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
                <div className="container band__reading">
                  <SectionHead id={s.id} title={s.title} body={s.body} />
                  {s.items?.length ? (
                    <ul className="not-do-grid">
                      {s.items.map((raw: any, i: number) => {
                        const item = itemText(raw);
                        return (
                          <li className="not-do" key={i}>
                            <span className="not-do__x" aria-hidden="true">
                              ✕
                            </span>
                            <strong>{item.title}</strong>
                            <CopyLine text={item.body} />
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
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
                  回到对账台，先填两个用量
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
