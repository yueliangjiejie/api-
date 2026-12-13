import { SiteFooter, SiteHeader } from "./SiteChrome";
import { CopyText } from "./CopyText";
import { siteStringsFor } from "../../lib/site-strings";

type Section = {
  id?: string;
  title?: string;
  body?: string;
  items?: unknown[];
  steps?: unknown[];
  note?: string;
};

export type DocContent = {
  title?: string;
  description?: string;
  h1?: string;
  heroText?: string;
  intro?: string;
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

// One document sheet for the site's policy pages: the receipts' paper tone,
// a sticky index of the sections on the left, running copy on the sheet.
export function DocumentPage({
  content,
  related,
  updated,
}: {
  content: DocContent;
  /** Extra cross-links the page owes the reader, rendered like doc-back. */
  related?: { label: string; href: string }[];
  /** The page's own last content change (YYYY-MM-DD); the policy pages keep the sheet's default date. */
  updated?: string;
}) {
  const s = siteStringsFor("zh");
  const updatedOn = updated ?? "2026-12-03";
  const sections = (content.sections ?? []).filter((sec) => sec.title || sec.body);
  const title = content.h1 ?? content.title;
  const lede = content.heroText ?? content.description ?? content.intro;

  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="container doc-hero">
          <h1>{title}</h1>
          {lede ? <p className="doc-lede">{lede}</p> : null}
          <p className="doc-updated">
            最后更新 <time dateTime={updatedOn}>{updatedOn}</time>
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
                {sec.steps?.length ? (
                  <ol className="doc-list doc-list--steps">
                    {sec.steps.map((raw, j) => {
                      const step = itemText(raw);
                      return (
                        <li key={j}>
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
