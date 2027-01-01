import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { CopyText, CopyLine } from "./CopyText";
import { siteStringsFor } from "../../lib/site-strings";

type Section = {
  id?: string;
  title?: string;
  body?: string;
  items?: unknown[];
  steps?: unknown[];
  note?: string;
  table?: { columns?: unknown[]; rows?: unknown[]; caption?: string; lastCheckedAt?: string };
};

type TableRow = {
  cells?: unknown[];
  status?: string;
  sourceUrl?: string;
  observedAt?: string;
};

type DocCta = { label?: string; href?: string; primary?: boolean };

export type DocContent = {
  title?: string;
  description?: string;
  h1?: string;
  heroText?: string;
  intro?: string;
  ctas?: DocCta[];
  sections?: Section[];
  faq?: { question?: string; answer?: string }[];
  lastCheckedAt?: string;
};

function itemText(item: unknown): { title?: string; body?: string } {
  if (typeof item === "string") return { body: item };
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    const title = typeof o.title === "string" ? o.title : typeof o.label === "string" ? o.label : undefined;
    const body =
      typeof o.body === "string"
        ? o.body
        : typeof o.text === "string"
          ? o.text
          : typeof o.value === "string"
            ? o.value
            : typeof o.description === "string"
              ? o.description
              : undefined;
    return { title, body };
  }
  return {};
}

// The page's own latest check date, taken from the tables' own rows
// (newest first), so the hero stamp never disagrees with the data below.
function newestCheck(content: DocContent): string | undefined {
  let out: string | undefined;
  const consider = (v: unknown) => {
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && v > (out ?? "")) out = v;
  };
  for (const sec of content.sections ?? []) {
    for (const row of sec.table?.rows ?? []) consider((row as TableRow).observedAt);
    consider(sec.table?.lastCheckedAt);
  }
  return out;
}

// A section's data table, same sheet as the home page's calc table: the first
// cell of each row is the row header, the rest render as inline copy so a
// cell can carry a link. A row that carries evidence (sourceUrl) gets its
// citation and check date on the row; the whole table states its roll-up
// check date once beside the table.
function DocTable({ table }: { table?: Section["table"] }) {
  const t = table as
    | (NonNullable<Section["table"]> & { caption?: string; lastCheckedAt?: string })
    | undefined;
  if (!t?.rows?.length) return null;
  const columns: string[] = (t.columns ?? []).map((c) =>
    typeof c === "string" ? c : ((c as { label?: string; title?: string })?.label ?? (c as { title?: string })?.title ?? ""),
  );
  const rows = (t.rows ?? []).map((r) => {
    const o = (Array.isArray(r) ? { cells: r } : r) as TableRow;
    return {
      cells: (o.cells ?? []).map((c) => String(c)),
      status: typeof o.status === "string" ? o.status : undefined,
      sourceUrl: typeof o.sourceUrl === "string" ? o.sourceUrl : undefined,
      observedAt: typeof o.observedAt === "string" ? o.observedAt : undefined,
    };
  });
  return (
    <div className="ss-scroll">
      <table className="data-table doc-table">
        {t.caption ? <caption className="doc-table__caption">{t.caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th scope="col" key={i}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={row.status === "unconfirmed" ? "row--unconfirmed" : undefined}>
              <th scope="row">{row.cells[0]}</th>
              {row.cells.slice(1).map((c, j) => (
                <td key={j}>
                  <CopyLine text={c} />
                  {j === row.cells.length - 2 && row.sourceUrl ? (
                    <span className="cell-src">
                      <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                        出处
                      </a>
                      {row.observedAt ? (
                        <>
                          {" · "}
                          <time dateTime={row.observedAt}>{row.observedAt}</time>
                        </>
                      ) : null}
                    </span>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {t.lastCheckedAt ? (
        <p className="table-stamp">
          表内各行的核对日期以每行为准；最近一轮整表核对见{" "}
          <time dateTime={t.lastCheckedAt}>{t.lastCheckedAt}</time>
        </p>
      ) : null}
    </div>
  );
}

// One document sheet for the site's policy and reference pages: the receipts'
// paper tone, a sticky index of the sections on the left, running copy on the
// sheet. Sections render in content order and choose their treatment by
// their own shape (prose, table, items, steps) — never by fixed position.
export function DocumentPage({
  content,
  related,
  updated,
}: {
  content: DocContent;
  /** Extra cross-links the page owes the reader, rendered like doc-back. */
  related?: { label: string; href: string }[];
  /** Overrides the date derived from the tables; the policy pages keep the sheet's default. */
  updated?: string;
}) {
  const s = siteStringsFor("zh");
  const updatedOn =
    updated ??
    newestCheck(content) ??
    (content as { schema?: { dateModified?: string } }).schema?.dateModified ??
    null;
  const sections = (content.sections ?? []).filter((sec) => sec.title || sec.body);
  const title = content.h1 ?? content.title;
  const lede = content.heroText ?? content.description ?? content.intro;
  const ctas = (content.ctas ?? []).filter((c): c is DocCta & { label: string; href: string } => Boolean(c.label && c.href));

  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="container doc-hero">
          <h1>{title}</h1>
          {lede ? (
            <p className="doc-lede">
              <CopyLine text={lede} />
            </p>
          ) : null}
          {ctas.length ? (
            <div className="doc-ctas">
              {ctas.map((cta) => (
                <a key={`${cta.href} ${cta.label}`} href={cta.href} className={cta.primary ? "btn btn--primary" : "btn btn--secondary"}>
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
          {updatedOn ? (
            <p className="doc-updated">
              最后更新 <time dateTime={updatedOn}>{updatedOn}</time>
            </p>
          ) : null}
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
              <section id={sec.id ?? `s${i + 1}`} key={sec.id ?? i} className="doc-section" data-sec={sec.id}>
                {sec.title ? <h2>{sec.title}</h2> : null}
                <CopyText text={sec.body} className="doc-prose" />
                <DocTable table={sec.table} />
                {sec.items?.length ? (
                  <dl className="doc-defs">
                    {sec.items.map((raw, j) => {
                      const item = itemText(raw);
                      return (
                        <div className="doc-def" key={j}>
                          {item.title ? <dt>{item.title}</dt> : null}
                          {item.body ? (
                            <dd>
                              <CopyText text={item.body} className="doc-item-text" />
                            </dd>
                          ) : null}
                        </div>
                      );
                    })}
                  </dl>
                ) : null}
                {sec.steps?.length ? (
                  <ol className="doc-list doc-list--steps">
                    {sec.steps.map((raw, j) => {
                      const step = itemText(raw);
                      return (
                        <li key={j}>
                          {step.title ? <strong>{step.title}</strong> : null}{" "}
                          <CopyText text={step.body} className="doc-item-text" />
                        </li>
                      );
                    })}
                  </ol>
                ) : null}
                {sec.note ? <CopyText text={sec.note} className="doc-note" /> : null}
              </section>
            ))}
            {content.faq?.length ? (
              <section
                className="doc-section doc-faq"
                id={sections.some((sec) => sec.id === "faq") ? "faq-list" : "faq"}
              >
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
            {(related ?? []).map((link) => (
              <p className="doc-back" key={link.href}>
                <a href={link.href}>{link.label}</a>
              </p>
            ))}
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
