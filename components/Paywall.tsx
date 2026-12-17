"use client";

import { useEffect, useState, type ReactNode } from "react";

// The pricing contract's entry offer (pack-7d) is what every paywall moment
// sells: one $3 pack, no subscription, 7 days, 20 cloud checks.
export const ENTRY_OFFER = {
  id: "pack-7d",
  tierId: "pack-7d",
  button: "获取 7 天核价包 — $3 一次",
  terms: "$3 一次性付款，有效期 7 天，20 次核价，到期不续费",
  href: "/api/pay/checkout?plan=pack-7d",
};

// Card bullets quote the contract entry's entitlements verbatim.
export const PACK_BULLETS = [
  "就这一次决定：7 天里随便核 20 次，核完就走，不会给你留一个订阅",
  "和在订阅里核出来的一模一样：当日单价、站方原文、抓取时间、CSV 导出",
];

export type PaywallMoment = "wait" | "limit" | "result" | "export" | "return" | "page";

type Status = { keysBound?: boolean; sign_in_ready?: boolean; ready?: boolean };

let statusCache: Promise<Status> | null = null;
function payStatus(): Promise<Status> {
  if (!statusCache) {
    statusCache = fetch("/api/pay/status", { headers: { Accept: "application/json" } })
      .then((response) => (response.ok ? (response.json() as Promise<Status>) : {}))
      .catch(() => ({}));
  }
  return statusCache;
}

// Selling waits on the owner twice: payment keys bound on the Worker, and a
// working sign-in client (buying needs an account on this site). Until both
// answer ready, an offer card shows no buy control — the free path stays
// untouched and no link points into /api/pay.
export function usePaywallReadiness(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    payStatus().then((status) => {
      if (live) setReady(Boolean(status.ready ?? (status.keysBound && status.sign_in_ready)));
    });
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

export function checkoutHref(tierId: string): string {
  return `/api/pay/checkout?plan=${tierId}`;
}

type OfferCardProps = {
  moment: PaywallMoment;
  title: string;
  bullets?: string[];
  terms?: string;
  note?: string;
  button?: string;
  href?: string;
  offer?: typeof ENTRY_OFFER;
};

// A strong, inline offer card. It sits after the free result (never on top of
// it), marks itself for the funnel, and only renders the checkout button once
// the Worker reports selling as ready.
export function OfferCard({
  moment,
  title,
  bullets = PACK_BULLETS,
  terms,
  note,
  button,
  href,
  offer = ENTRY_OFFER,
}: OfferCardProps) {
  const ready = usePaywallReadiness();
  return (
    <aside className="paywall-card" data-shipsite-paywall data-shipsite-moment={moment} data-shipsite-offer={offer.id}>
      <p className="paywall-card__title">{title}</p>
      <ul className="paywall-card__bullets">
        {bullets.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {ready ? (
        <a
          className="btn btn--primary"
          href={href ?? offer.href}
          data-shipsite-cta
          data-shipsite-moment={moment}
          data-shipsite-offer={offer.id}
          data-product={offer.tierId}
        >
          {button ?? offer.button}
        </a>
      ) : (
        <p className="paywall-card__soon">付费通道还没有开放，现在不收款；开放后这里会出现购买按钮。</p>
      )}
      <p className="paywall-card__terms">{terms ?? offer.terms}</p>
      {note ? <p className="paywall-card__note">{note}</p> : null}
    </aside>
  );
}

// The wait moment: free versus paid side by side, before a first result.
// Never a modal, never covering the tool.
export function WaitCompare({
  moment = "wait",
  freeTitle,
  freePoints,
  paidTitle,
  paidPoints,
  note,
}: {
  moment?: PaywallMoment;
  freeTitle: string;
  freePoints: string[];
  paidTitle: string;
  paidPoints: string[];
  note?: string;
}) {
  const ready = usePaywallReadiness();
  return (
    <div
      className="paywall-card paywall-compare"
      data-shipsite-paywall
      data-shipsite-moment={moment}
      data-shipsite-offer={ENTRY_OFFER.id}
    >
      <div>
        <p className="paywall-card__title">{freeTitle}</p>
        <ul className="paywall-card__bullets">
          {freePoints.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="paywall-card__title">{paidTitle}</p>
        <ul className="paywall-card__bullets">
          {paidPoints.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {ready ? (
          <a
            className="btn btn--primary"
            href={ENTRY_OFFER.href}
            data-shipsite-cta
            data-shipsite-moment={moment}
            data-shipsite-offer={ENTRY_OFFER.id}
            data-product={ENTRY_OFFER.tierId}
          >
            {ENTRY_OFFER.button}
          </a>
        ) : (
          <p className="paywall-card__soon">付费通道还没有开放，现在不收款。</p>
        )}
      </div>
      {note ? <p className="paywall-card__note">{note}</p> : null}
    </div>
  );
}

// Mobile variant: the offer docks below the viewport content instead of
// scrolling out of view. data-keep-clear tells the layout it must never sit
// over the tool's own start button.
export function BottomSheet({
  moment = "result",
  title,
  onDismiss,
}: {
  moment?: PaywallMoment;
  title: string;
  onDismiss?: () => void;
}) {
  const ready = usePaywallReadiness();
  return (
    <div
      className="paywall-sheet"
      data-shipsite-paywall
      data-shipsite-moment={moment}
      data-shipsite-offer={ENTRY_OFFER.id}
      data-keep-clear="tool-start"
    >
      <p className="paywall-card__title">{title}</p>
      {ready ? (
        <a
          className="btn btn--primary"
          href={ENTRY_OFFER.href}
          data-shipsite-cta
          data-shipsite-moment={moment}
          data-shipsite-offer={ENTRY_OFFER.id}
          data-product={ENTRY_OFFER.tierId}
        >
          {ENTRY_OFFER.button}
        </a>
      ) : (
        <p className="paywall-card__soon">付费通道还没有开放，现在不收款。</p>
      )}
      <p className="paywall-card__terms">{ENTRY_OFFER.terms}</p>
      {onDismiss ? (
        <button type="button" className="paywall-sheet__close" onClick={onDismiss}>
          收起
        </button>
      ) : null}
    </div>
  );
}

// The site-wide entry offer (home CTA 「核价怎么买」): the same checkout link
// as the pricing page's leading pack button while selling is open, a plain
// link to /pricing/ before that.
export function EntryCta({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const ready = usePaywallReadiness();
  if (!ready) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  }
  return (
    <a
      className={className}
      href={ENTRY_OFFER.href}
      data-shipsite-cta
      data-shipsite-moment="page"
      data-shipsite-offer={ENTRY_OFFER.id}
      data-product={ENTRY_OFFER.tierId}
    >
      {children}
    </a>
  );
}
