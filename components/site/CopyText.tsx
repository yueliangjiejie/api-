import type { ReactNode } from "react";

// The one way approved copy reaches a page: inline links written as
// [label](/path/) become real links, **bold** becomes <strong>, blank lines
// split paragraphs. Pages must not print a section's body as a bare string.

const INLINE = /(\[[^\]\n]+\]\([^)\s]+\)|\*\*[^*\n]+\*\*)/g;

function safeHref(href: string): string | null {
  if (href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://") || href.startsWith("#")) {
    return href;
  }
  return null;
}

export function inlineCopy(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(INLINE.source, "g");
  while ((match = re.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("[")) {
      const bits = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      const href = bits ? safeHref(bits[2]) : null;
      if (bits && href) {
        const external = href.startsWith("http");
        nodes.push(
          <a
            key={`l${match.index}`}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {bits[1]}
          </a>,
        );
      } else {
        nodes.push(bits ? bits[1] : token);
      }
    } else {
      nodes.push(<strong key={`b${match.index}`}>{token.slice(2, -2)}</strong>);
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function CopyText({ text, className }: { text?: string | null; className?: string }) {
  if (!text) return null;
  const paragraphs = String(text)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className={className}>
      {paragraphs.map((para, i) => (
        <p key={i}>{inlineCopy(para)}</p>
      ))}
    </div>
  );
}

export function CopyLine({ text }: { text?: string | null }) {
  if (!text) return null;
  return <>{inlineCopy(String(text))}</>;
}
