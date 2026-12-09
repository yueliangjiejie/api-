import contact from "../../content/contact.json";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { CopyText } from "../site/CopyText";
import { ContactForm } from "../tools/ContactForm";
import { siteStringsFor } from "../../lib/site-strings";
import type { DocContent } from "../site/DocumentPage";

export function ContactPage() {
  const content = contact as unknown as DocContent;
  const s = siteStringsFor("zh");
  const sections = content.sections ?? [];

  return (
    <>
      <SiteHeader />
      <main id="main">
      <article>
        <div className="container contact-hero">
          <h1>{content.h1 ?? content.title}</h1>
          <p className="doc-lede">{content.heroText ?? content.description}</p>
          <p className="doc-updated">
            最后更新 <time dateTime="2026-12-03">2026-12-03</time>
          </p>
        </div>
        <div className="container contact-grid">
          <div className="contact-form-card">
            <ContactForm />
            <p className="contact-time">{s.contact.responseTime}</p>
          </div>
          <div className="contact-copy">
            {sections.map((sec, i) => (
              <section id={sec.id ?? `s${i + 1}`} key={sec.id ?? i} className="contact-section">
                <h2>{sec.title}</h2>
                <CopyText text={sec.body} className="doc-prose" />
                {sec.items?.length ? (
                  <ul className="doc-list">
                    {sec.items.map((item, j) => (
                      <li key={j}>
                        <CopyText text={typeof item === "string" ? item : String((item as { body?: string; title?: string }).body ?? (item as { title?: string }).title ?? "")} className="doc-item-text" />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            {content.faq?.length ? (
              <section className="contact-section" id="faq">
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
          </div>
        </div>
      </article>
    </main>
      <SiteFooter />
    </>
  );
}
