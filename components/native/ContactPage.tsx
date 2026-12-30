import contact from "../../content/contact.json";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { CopyText } from "../site/CopyText";
import { ContactForm } from "../tools/ContactForm";
import { siteStringsFor } from "../../lib/site-strings";
import type { DocContent } from "../site/DocumentPage";

// /contact/: the message form is the page. It sits where the eye lands
// (left column on desktop, first on a phone), with what to write beside it;
// what this site cannot help with reads quietly below. Sections render in
// content order — the first beside the form, the rest stacked under it —
// and nothing here carries a date: the page is a letter box, not a record.
export function ContactPage() {
  const content = contact as unknown as DocContent;
  const s = siteStringsFor("zh");
  const sections = content.sections ?? [];
  const [first, ...rest] = sections;
  const firstItems =
    (first as { items?: { title: string; body: string }[] } | undefined)?.items ?? [];

  return (
    <>
      <SiteHeader />
      <main id="main">
        <article>
          <div className="container contact-hero">
            <h1>{content.h1 ?? content.title}</h1>
            <p className="doc-lede">{content.heroText ?? content.description}</p>
            <div className="doc-hero__links">
              {(content.ctas ?? []).map((cta) => (
                <a key={cta.href} className={cta.primary ? "btn btn--primary" : "quiet-link"} href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </div>
          </div>
          <div className="container contact-grid">
            <div className="contact-form-card">
              <ContactForm />
              <p className="contact-time">{s.contact.responseTime}</p>
            </div>
            {first ? (
              <section className="contact-copy" id={first.id}>
                <h2>{first.title}</h2>
                <CopyText text={first.body} className="doc-prose" />
                {firstItems.length ? (
                  <ul className="contact-list">
                    {firstItems.map((item) => (
                      <li key={item.title}>
                        <h3>{item.title}</h3>
                        <CopyText text={item.body} className="doc-item-text" />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}
          </div>
          <div className="container">
            {rest.map((section) => (
              <section className="contact-section" key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                <CopyText text={section.body} className="doc-prose" />
              </section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
