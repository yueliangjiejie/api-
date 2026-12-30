"use client";

import { usePathname } from "next/navigation";
import { siteConfig, type SiteConfig } from "../../lib/site-config";
import { uiStringsFor, fill } from "../../lib/ui-strings";
import { SiteEvents } from "../SiteEvents";
import { AccountArea } from "../AccountArea";

type NavLink = { label: string; href: string };
type FooterGroup = { title: string; links: NavLink[] };
type ChromeConfig = SiteConfig & {
  nav?: NavLink[];
  footerGroups?: FooterGroup[];
  footerNote?: string;
};

function normalize(path: string): string {
  if (!path) return "/";
  const withSlash = path.endsWith("/") ? path : `${path}/`;
  return withSlash.startsWith("/") ? withSlash : `/${withSlash}`;
}

// 页眉在 config.nav 之后追加 navGroups 的链接（同一地址不重复），
// 让对比、关停这些页在页眉一次可点。
function navGroupLinks(config: ChromeConfig): NavLink[] {
  const seen = new Set((config.nav ?? []).map((l) => l.href));
  const groups = (config as { navGroups?: { items?: NavLink[] }[] }).navGroups ?? [];
  const rest: NavLink[] = [];
  for (const group of groups) {
    for (const link of group.items ?? []) {
      if (seen.has(link.href)) continue;
      seen.add(link.href);
      rest.push(link);
    }
  }
  return rest;
}

export function SiteHeader({
  config = siteConfig as unknown as ChromeConfig,
  language = "zh",
  currentPath,
}: {
  config?: ChromeConfig;
  language?: string;
  currentPath?: string;
}) {
  const pathname = usePathname() ?? currentPath;
  const here = pathname ? normalize(pathname) : "";
  const s = uiStringsFor(language);
  const brand = config.brandName ?? s.chrome.brandFallback;

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        {s.skip}
      </a>
      <div className="container site-header__inner">
        <a className="brand" href="/" aria-label={`${brand} ${s.chrome.brandHome}`}>
          {config.brandLogo ? (
            <img className="brand-logo" src={String(config.brandLogo)} alt="" width={30} height={30} aria-hidden="true" />
          ) : null}
          <span className="brand__name">{brand}</span>
        </a>
        <nav className="site-nav" aria-label={s.nav}>
          {(config.nav ?? []).map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={here && normalize(item.href) === here ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
          {navGroupLinks(config).map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={here && normalize(item.href) === here ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a className="btn btn--outline header-cta" href="/pricing/">
          {s.chrome.headerCta}
        </a>
        <AccountArea labels={s.account} pricingHref="/pricing/" className="site-account" />
      </div>
    </header>
  );
}

export function SiteFooter({
  config = siteConfig as unknown as ChromeConfig,
  language = "zh",
  currentPath,
}: {
  config?: ChromeConfig;
  language?: string;
  currentPath?: string;
}) {
  const pathname = usePathname() ?? currentPath;
  const here = pathname ? normalize(pathname) : "";
  const year = new Date().getUTCFullYear();
  const s = uiStringsFor(language);
  const brand = config.brandName ?? s.chrome.brandFallback;

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="brand" href="/">
            {config.brandLogo ? (
              <img className="brand-logo" src={String(config.brandLogo)} alt="" width={28} height={28} aria-hidden="true" />
            ) : null}
            <span className="brand__name">{brand}</span>
          </a>
          <p className="footer-note">{s.chrome.footerBlurb}</p>
        </div>
        {(config.footerGroups ?? []).map((group) => (
          <nav className="footer-group" key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={`${group.title}-${link.href}`}>
                  <a
                    href={link.href}
                    aria-current={here && normalize(link.href) === here ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer-smallprint">
        {config.footerNote ? <p className="footer-note">{config.footerNote}</p> : null}
        <p className="footer-note">{fill(s.chrome.rights, { year, brand })}</p>
      </div>
      {/* 一次来访记一次：每个页面都渲染页脚，SiteEvents 在这里挂载；Layout 页（not-found）由工具包自行上报，重复挂载靠同一 tick 的去重窗口合并。 */}
      <SiteEvents />
    </footer>
  );
}
