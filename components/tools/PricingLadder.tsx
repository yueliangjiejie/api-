"use client";

import { useState } from "react";
import { SignInQuietLink } from "./SignInQuietLink";

// The /pricing/ ladder: three columns (免费 / 核价订阅 / 一次性核价包). Each
// paid column is a list of selectable sizes; the selected size drives the
// column's big figure and its under-line — what the buyer pays today, or for
// 年付 the per-month equivalent with the yearly total beside it. The approved
// copy's four items render inside the columns: the free card's text, each
// subscription row's detail under the selected row, and the packs summary
// under the packs figure. Sales are paused for this site
// (lib/site-config.json publicSalesAllowed=false), so there is no checkout
// control anywhere in the ladder; the rows still carry
// data-shipsite-plan-option / data-product so the plan surface stays
// machine-readable while checkout stays closed.

export type LadderStrings = {
  freeCol: string;
  freeLine: string;
  freeCta: string;
  subCol: string;
  packsCol: string;
  monthly: string;
  annual: string;
  annualSaveNote: string;
  billedMonthly: string;
  billedAnnual: string;
  perMonthNote: string;
  packOnce: string;
  perCheckNote: string;
  creditsMonth: string;
  creditsOnce: string;
  rowPerMonth: string;
  rowPerYear: string;
  recommended: string;
  ladderAria: string;
  billingAria: string;
  subAria: string;
  packsAria: string;
};

type SubRow = {
  id: string;
  name: string;
  credits: number;
  monthlyUsd: number;
  annualUsd: number;
  recommended?: boolean;
};

type PackRow = {
  id: string;
  name: string;
  credits: number;
  priceUsd: number;
  recommended?: boolean;
};

export type LadderData = { sub: SubRow[]; packs: PackRow[] };

export type LadderContent = {
  free: { title: string; body: string };
  packsNote?: string;
  subDetails?: Record<string, string>;
};

function money(usd: number): string {
  const fixed = usd.toFixed(2);
  const trimmed = fixed.endsWith(".00") ? fixed.slice(0, -3) : fixed;
  return `$${trimmed}`;
}

function perCheck(usd: number, credits: number): string {
  let v = (usd / credits).toFixed(3);
  if (v.endsWith("000")) v = v.slice(0, -3);
  else if (v.endsWith("00")) v = v.slice(0, -1);
  else if (v.endsWith("0")) v = v.slice(0, -1);
  return `$${v}`;
}

function fill(label: string, vars: Record<string, string>): string {
  return label.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
}

export function PricingLadder({
  data,
  content,
  strings,
}: {
  data: LadderData;
  content: LadderContent;
  strings: LadderStrings;
}) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [subId, setSubId] = useState(
    data.sub.find((r) => r.recommended)?.id ?? data.sub[0]?.id ?? ""
  );
  const [packId, setPackId] = useState(
    data.packs.find((r) => r.recommended)?.id ?? data.packs[0]?.id ?? ""
  );

  const sub = data.sub.find((r) => r.id === subId) ?? data.sub[0];
  const pack = data.packs.find((r) => r.id === packId) ?? data.packs[0];

  const subSave =
    sub && sub.monthlyUsd * 12 > sub.annualUsd
      ? sub.monthlyUsd * 12 - sub.annualUsd
      : 0;
  const subPct =
    sub && sub.monthlyUsd * 12 > 0
      ? Math.round(((sub.monthlyUsd * 12 - sub.annualUsd) / (sub.monthlyUsd * 12)) * 100)
      : 0;

  const subDetail = sub && content.subDetails ? content.subDetails[sub.id] : undefined;

  return (
    <div className="ladder" role="group" aria-label={strings.ladderAria}>
      <section className="ladder-col ladder-col--free" aria-label={content.free.title}>
        <h3 className="ladder-col__name">{content.free.title}</h3>
        <p className="ladder-figure">
          <span className="ladder-figure__num">$0</span>
        </p>
        <p className="ladder-detail">{content.free.body}</p>
        <div className="ladder-col__end">
          <SignInQuietLink label={strings.freeCta} returnTo="/pricing/" className="btn btn--ghost ladder-login" />
        </div>
      </section>

      <section className="ladder-col" aria-label={strings.subCol}>
        <h3 className="ladder-col__name">{strings.subCol}</h3>
        <div className="ladder-toggle" role="radiogroup" aria-label={strings.billingAria}>
          <label className={`ladder-toggle__opt${billing === "monthly" ? " is-on" : ""}`}>
            <input
              type="radio"
              name="ladder-billing"
              value="monthly"
              checked={billing === "monthly"}
              onChange={() => setBilling("monthly")}
            />
            {strings.monthly}
          </label>
          <label className={`ladder-toggle__opt${billing === "annual" ? " is-on" : ""}`}>
            <input
              type="radio"
              name="ladder-billing"
              value="annual"
              checked={billing === "annual"}
              onChange={() => setBilling("annual")}
            />
            {strings.annual}
          </label>
        </div>
        {subSave > 0 ? (
          <p className="ladder-save" aria-live="polite">
            {fill(strings.annualSaveNote, {
              save: money(subSave),
              pct: String(subPct),
            })}
          </p>
        ) : null}

        <div className="ladder-rows" role="radiogroup" aria-label={strings.subAria}>
          {data.sub.map((row) => {
            const base = billing === "annual" ? row.annualUsd / 12 : row.monthlyUsd;
            return (
              <label
                key={row.id}
                data-shipsite-plan-option
                data-product={row.id}
                className={`ladder-row${row.id === subId ? " is-on" : ""}${row.recommended ? " ladder-row--rec" : ""}`}
              >
                <input
                  type="radio"
                  name="ladder-sub"
                  value={row.id}
                  checked={row.id === subId}
                  onChange={() => setSubId(row.id)}
                  aria-label={row.name}
                />
                {row.recommended ? (
                  <span className="ladder-row__badge">{strings.recommended}</span>
                ) : null}
                <span className="ladder-row__name">{row.name}</span>
                <span className="ladder-row__meta">
                  {fill(strings.creditsMonth, { n: String(row.credits) })}
                  {" · "}
                  {fill(strings.perCheckNote, { p: perCheck(base, row.credits) })}
                </span>
                <span className="ladder-row__price">
                  {billing === "annual"
                    ? fill(strings.rowPerYear, { p: money(row.annualUsd) })
                    : fill(strings.rowPerMonth, { p: money(row.monthlyUsd) })}
                </span>
              </label>
            );
          })}
        </div>

        {sub ? (
          <div className="ladder-live" aria-live="polite">
            <p className="ladder-figure">
              <span className="ladder-figure__num">
                {billing === "annual" ? money(sub.annualUsd / 12) : money(sub.monthlyUsd)}
              </span>
              <span className="ladder-figure__unit">
                {billing === "annual"
                  ? `${strings.billedAnnual} ${money(sub.annualUsd)} · ${fill(strings.perMonthNote, { p: money(sub.annualUsd / 12) })}`
                  : strings.billedMonthly}
              </span>
            </p>
            {subDetail ? <p className="ladder-detail">{subDetail}</p> : null}
          </div>
        ) : null}
      </section>

      <section className="ladder-col" aria-label={strings.packsCol}>
        <h3 className="ladder-col__name">{strings.packsCol}</h3>
        <div className="ladder-rows" role="radiogroup" aria-label={strings.packsAria}>
          {data.packs.map((row) => (
            <label
              key={row.id}
              data-shipsite-plan-option
              data-product={row.id}
              className={`ladder-row${row.id === packId ? " is-on" : ""}${row.recommended ? " ladder-row--rec" : ""}`}
            >
              <input
                type="radio"
                name="ladder-pack"
                value={row.id}
                checked={row.id === packId}
                onChange={() => setPackId(row.id)}
                aria-label={row.name}
              />
              {row.recommended ? (
                <span className="ladder-row__badge">{strings.recommended}</span>
              ) : null}
              <span className="ladder-row__name">{row.name}</span>
              <span className="ladder-row__meta">
                {fill(strings.creditsOnce, { n: String(row.credits) })}
                {" · "}
                {fill(strings.perCheckNote, { p: perCheck(row.priceUsd, row.credits) })}
              </span>
              <span className="ladder-row__price">{money(row.priceUsd)}</span>
            </label>
          ))}
        </div>
        {pack ? (
          <div className="ladder-live" aria-live="polite">
            <p className="ladder-figure">
              <span className="ladder-figure__num">{money(pack.priceUsd)}</span>
              <span className="ladder-figure__unit">{strings.packOnce}</span>
            </p>
          </div>
        ) : null}
        {content.packsNote ? <p className="ladder-detail">{content.packsNote}</p> : null}
      </section>
    </div>
  );
}
