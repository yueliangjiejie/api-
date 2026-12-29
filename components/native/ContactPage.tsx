import contact from "../../content/contact.json";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { CopyText } from "../site/CopyText";
import { ContactForm } from "../tools/ContactForm";
import { siteStringsFor } from "../../lib/site-strings";
import type { DocContent } from "../site/DocumentPage";

// /contact/: the message form is the page and the first screen keeps only
// what a letter needs — the four controls, the send button and its notes.
// Every explanation (what to write, what we cannot help with) stacks below
// the form card, so nothing to read sits beside or above the inputs.
// Sections render in content order below the tool and nothing here carries
// a date: the page is a letter box, not a record.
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
          </div>
          <div className="container contact-grid">
            <div className="contact-form-card">
              <ContactForm />
              <p className="contact-time">{s.contact.responseTime}</p>
            </div>
          </div>
          <div className="container">
            {sections.map((section) => (
              <section className="contact-section" key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                <CopyText text={section.body} className="doc-prose" />
                {"items" in section && section.items?.length ? (
                  <ul className="contact-list">
                    {(section.items as { title?: string; body?: string }[]).map((item) => (
                      <li key={item.title}>
                        <h3>{item.title}</h3>
                        <CopyText text={item.body} className="doc-item-text" />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
