import { siteConfig, type SiteConfig } from "../../lib/site-config";

type NavLink = { label: string; href: string };
type FooterGroup = { title: string; links: NavLink[] };

function asLinks(value: unknown): NavLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is { label?: unknown; href?: unknown } => !!item && typeof item === "object")
    .map((item) => ({ label: String(item.label ?? ""), href: String(item.href ?? "/") }))
    .filter((item) => item.label.length > 0);
}

function asGroups(value: unknown): FooterGroup[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is { title?: unknown; links?: unknown } => !!item && typeof item === "object")
    .map((item) => ({ title: String(item.title ?? ""), links: asLinks(item.links) }))
    .filter((group) => group.links.length > 0);
}

function isCurrent(href: string, currentPath: string | undefined): boolean {
  if (!currentPath) return false;
  const normalize = (path: string) => (path.endsWith("/") ? path : `${path}/`);
  return normalize(href) === normalize(currentPath);
}

export function SiteHeader({
  config = siteConfig,
  currentPath,
}: {
  config?: SiteConfig;
  language?: string;
  currentPath?: string;
}) {
  const nav = asLinks((config as unknown as { nav?: unknown }).nav);
  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <div className="container site-header__inner">
        <a className="brand" href="/" aria-label={`${config.brandName ?? "首页"} 首页`}>
          {config.brandLogo ? (
            <img src={String(config.brandLogo)} alt="" width={30} height={30} aria-hidden="true" />
          ) : null}
          <span className="brand__name">{config.brandName ?? "API 聚合网站"}</span>
        </a>
        <nav className="site-nav" aria-label="主导航">
          {nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={isCurrent(item.href, currentPath) ? "page" : undefined}>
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
  const groups = asGroups((config as unknown as { footerGroups?: unknown }).footerGroups);
  const note = (config as unknown as { footerNote?: string }).footerNote;
  const year = new Date().getUTCFullYear();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="brand" href="/">
            {config.brandLogo ? <img src={String(config.brandLogo)} alt="" width={28} height={28} aria-hidden="true" /> : null}
            <span className="brand__name">{config.brandName ?? "API 聚合网站"}</span>
          </a>
          <p className="footer-note">
            免费比价在浏览器里算完，不注册、不收集你的用量。云端核价按次计费。
          </p>
        </div>
        {groups.map((group) => (
          <nav className="footer-group" key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={`${group.title}-${link.href}`}>
                  <a href={link.href} aria-current={isCurrent(link.href, currentPath) ? "page" : undefined}>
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
          © {year} {config.brandName ?? "API 聚合网站"} · 本站不收 API Key，不代管你的密钥。
        </p>
      </div>
    </footer>
  );
}
