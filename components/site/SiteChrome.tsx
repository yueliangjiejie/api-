"use client";

import { usePathname } from "next/navigation";
import { siteConfig, type SiteConfig } from "../../lib/site-config";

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

export function SiteHeader({
  config = siteConfig,
  currentPath,
}: {
  config?: SiteConfig;
  language?: string;
  currentPath?: string;
}) {
  const chrome = config as ChromeConfig;
  const nav = (chrome.nav ?? []) as NavLink[];
  const pathname = usePathname() ?? currentPath;
  const here = pathname ? normalize(pathname) : "";

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <div className="container site-header__inner">
        <a className="brand" href="/" aria-label={`${chrome.brandName ?? "API 聚合网站"} 首页`}>
          {chrome.brandLogo ? (
            <img src={String(chrome.brandLogo)} alt="" width={30} height={30} aria-hidden="true" />
          ) : null}
          <span className="brand__name">{chrome.brandName ?? "API 聚合网站"}</span>
        </a>
        <nav className="site-nav" aria-label="主导航">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={here && normalize(item.href) === here ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a className="btn btn--outline header-cta" href="/#tool">
          算月账单
        </a>
      </div>
    </header>
  );
}

export function SiteFooter({
  config = siteConfig,
  currentPath,
}: {
  config?: SiteConfig;
  language?: string;
  currentPath?: string;
}) {
  const chrome = config as ChromeConfig;
  const groups = (chrome.footerGroups ?? []) as FooterGroup[];
  const note = chrome.footerNote;
  const pathname = usePathname() ?? currentPath;
  const here = pathname ? normalize(pathname) : "";
  const year = new Date().getUTCFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="brand" href="/">
            {chrome.brandLogo ? (
              <img src={String(chrome.brandLogo)} alt="" width={28} height={28} aria-hidden="true" />
            ) : null}
            <span className="brand__name">{chrome.brandName ?? "API 聚合网站"}</span>
          </a>
          <p className="footer-note">免费比价在浏览器里算完，不注册、不收集你的用量。云端核价按次计费。</p>
        </div>
        {groups.map((group) => (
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
        {note ? <p className="footer-note">{note}</p> : null}
        <p className="footer-note">
          © {year} {chrome.brandName ?? "API 聚合网站"} · 本站不收 API Key，不代管你的密钥。
        </p>
      </div>
    </footer>
  );
}
