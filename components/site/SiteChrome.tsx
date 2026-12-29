"use client";

import { usePathname } from "next/navigation";
import { siteConfig, type SiteConfig } from "../../lib/site-config";
import { SiteEvents } from "../SiteEvents";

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
  currentPath,
}: {
  config?: ChromeConfig;
  language?: string;
  currentPath?: string;
}) {
  const pathname = usePathname() ?? currentPath;
  const here = pathname ? normalize(pathname) : "";

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <div className="container site-header__inner">
        <a className="brand" href="/" aria-label={`${config.brandName ?? "API 聚合网站"} 首页`}>
          {config.brandLogo ? (
            <img className="brand-logo" src={String(config.brandLogo)} alt="" width={30} height={30} aria-hidden="true" />
          ) : null}
          <span className="brand__name">{config.brandName ?? "API 聚合网站"}</span>
        </a>
        <nav className="site-nav" aria-label="主导航">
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
        <a className="btn btn--outline header-cta" href="/#tool">
          算月账单
        </a>
      </div>
    </header>
  );
}

export function SiteFooter({
  config = siteConfig as unknown as ChromeConfig,
  currentPath,
}: {
  config?: ChromeConfig;
  language?: string;
  currentPath?: string;
}) {
  const pathname = usePathname() ?? currentPath;
  const here = pathname ? normalize(pathname) : "";
  const year = new Date().getUTCFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="brand" href="/">
            {config.brandLogo ? (
              <img className="brand-logo" src={String(config.brandLogo)} alt="" width={28} height={28} aria-hidden="true" />
            ) : null}
            <span className="brand__name">{config.brandName ?? "API 聚合网站"}</span>
          </a>
          <p className="footer-note">免费比价在浏览器里算完，不注册、不收集你的用量。</p>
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
        <p className="footer-note">
          © {year} {config.brandName ?? "API 聚合网站"}。本站不收 API Key，不代管你的密钥。
        </p>
      </div>
      {/* 一次来访记一次：每个页面都渲染页脚，SiteEvents 在这里挂载；Layout 页（not-found）由工具包自行上报，重复挂载靠同一 tick 的去重窗口合并。 */}
      <SiteEvents />
    </footer>
  );
}
