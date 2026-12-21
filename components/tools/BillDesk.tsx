"use client";

import { fill } from "../../lib/ui-strings";

import { useState } from "react";
import { track } from "../../lib/shipsite-events";
import {
  MONTH_OPTIONS,
  TOKEN_MODELS,
  computeTokenBill,
  formatMoney,
  formatNumber,
  type TokenBill,
} from "../../lib/price-data";
import type { UiStrings } from "../../lib/ui-strings";

import { OfferCard, ENTRY_OFFER, PACK_BULLETS } from "../Paywall";

function cnDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return month && day ? `${month} 月 ${day} 日` : value;
}

type Props = { strings: UiStrings };

export function BillDesk({ strings }: Props) {
  const t = strings.bill;
  const [model, setModel] = useState(TOKEN_MODELS[0].id);
  const [inTokens, setInTokens] = useState("");
  const [outTokens, setOutTokens] = useState("");
  const [months, setMonths] = useState(1);
  const [hasRun, setHasRun] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inNum = Number(inTokens);
  const outNum = Number(outTokens);
  const filled = inTokens.trim().length > 0 && outTokens.trim().length > 0;
  const numeric = Number.isFinite(inNum) && Number.isFinite(outNum) && inNum >= 0 && outNum >= 0;
  const ready = filled && numeric;

  let bill: TokenBill | null = null;
  if (hasRun && ready) {
    bill = computeTokenBill(model, inNum / 1_000_000, outNum / 1_000_000, months);
  }

  function start() {
    if (!filled) {
      setHasRun(false);
      setError(inTokens.trim().length === 0 && outTokens.trim().length === 0 ? t.errorBoth : inTokens.trim().length === 0 ? t.errorInput : t.errorOutput);
      const firstId = inTokens.trim().length === 0 ? "bill-in" : "bill-out";
      document.getElementById(firstId)?.focus();
      return;
    }
    if (!numeric) {
      setHasRun(false);
      setError(t.errorInvalid);
      return;
    }
    setError(null);
    setHasRun(true);
    // 记一次「跨站账单算出来了」，供 /api/_site/summary 汇总近 7 天真实结果数；
    // 只带工具标记，访客填的用量不进这条上报。
    track("cross_site_bill", { tool: "cross-site-token-bill" });
  }

  const maxAmount = bill
    ? Math.max(...bill.monthly.map((line) => line.amount ?? 0), 0.000001)
    : 1;
  const cheapestAmount = bill
    ? Math.min(...bill.monthly.filter((line) => line.amount !== null).map((line) => line.amount as number), Number.POSITIVE_INFINITY)
    : 0;
  const base = bill && Number.isFinite(cheapestAmount) ? cheapestAmount : 0;
  const checkedDates = bill
    ? bill.monthly.map((line) => line.checkedAt).filter(Boolean).sort()
    : [];
  const freshDate = checkedDates.length ? cnDate(checkedDates[checkedDates.length - 1]) : "";

  return (
    <section
      className={bill ? "desk" : "desk desk--empty"}
      id="tool"
      aria-labelledby="bill-title"
      data-capability="cross-site-token-bill"
      data-also="output-unit-bill multi-month-total"
      data-capabilities="cross-site-token-bill multi-month-total"
      data-operation="tool-spec"
      data-instrument
      data-state={error ? "error" : bill ? "success" : "idle"}
    >
      <div className="desk__head">
        <h2 id="bill-title">{t.title}</h2>
      </div>
      <div className="desk__form">
        <div className="field">
          <label htmlFor="model">{t.model}</label>
          <select id="model" data-tool-input="model" name="model" value={model} onChange={(event) => setModel(event.target.value)}>
            {TOKEN_MODELS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="input-tokens">{t.inputTokens}</label>
          <input
            id="input-tokens" data-tool-input="input-tokens"
            name="input-tokens"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            placeholder="例如 30000000"
            value={inTokens}
            onChange={(event) => setInTokens(event.target.value)}
            aria-describedby="bill-in-hint"
            aria-invalid={error !== null && inTokens.trim().length === 0 ? true : undefined}
          />
          <p className="field__hint" id="bill-in-hint">
            {t.unitHint}
          </p>
        </div>
        <div className="field">
          <label htmlFor="output-tokens">{t.outputTokens}</label>
          <input
            id="output-tokens" data-tool-input="output-tokens"
            name="output-tokens"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            placeholder="例如 10000000"
            value={outTokens}
            onChange={(event) => setOutTokens(event.target.value)}
            aria-invalid={error === t.errorOutput || error === t.errorBoth ? true : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="month-count">{t.months}</label>
          <select id="month-count" data-tool-input="month-count" name="month-count" value={months} onChange={(event) => setMonths(Number(event.target.value))}>
            {MONTH_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {fill(t.monthsUnit, { n: value })}
              </option>
            ))}
          </select>
        </div>
        {error ? (
          <p className="field__error" role="alert" data-tool-output="bill">
            {error}
          </p>
        ) : null}
        <div className="desk__actions">
          <button
            type="button"
            className={ready ? "btn btn--primary" : "btn btn--primary is-waiting"}
            onClick={start}
            data-jtbd-action data-tool-start="cross-site-token-bill"
          >
            {ready ? t.start : t.startNotReady}
          </button>
          <p className="desk__what">{t.whatComesBack}</p>
        </div>
      </div>

        <div className="desk__results">
          {bill ? (
            <div className="slip" data-tool-output="bill">
              <p className="slip__meta">
              {fill(t.usageLine, { input: formatNumber(inNum), output: formatNumber(outNum), model: bill.modelName })} · {fill(t.monthsUnit, { n: bill.months })}
            </p>
            <p className="slip__summary">
              {fill(t.summary, {
                model: bill.modelName,
                count: bill.monthly.filter((line) => line.amount !== null).length,
                unverified: bill.monthly.filter((line) => line.amount === null).length,
              })}
            </p>
            <table className="bill-table">
              <caption className="sr-only">
                {fill(t.ledgerAria, { model: bill.modelName, n: bill.months })}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{t.station}</th>
                  <th scope="col">{t.monthly}</th>
                  <th scope="col">{t.gap}</th>
                  <th scope="col">{t.checked}</th>
                </tr>
              </thead>
              <tbody>
                {bill.monthly.map((line) => {
                  const share = line.amount === null ? 0 : (base / maxAmount) * 100;
                  const extra = line.amount === null ? 0 : ((line.amount - base) / maxAmount) * 100;
                  return (
                    <tr key={line.siteId}>
                      <th scope="row">
                        {line.siteName}
                        {line.cheapest ? <span className="tag">{t.cheapest}</span> : null}
                      </th>
                      <td>
                        {line.amount === null ? (
                          <span className="tag tag--muted">{t.unverified}</span>
                        ) : (
                          <>
                            <span className="bill-amount">{formatMoney(line.amount, line.currency)}</span>
                            <span className="bar-cell" aria-hidden="true">
                              <span className="bar-track">
                                <span className="bar-base" style={{ width: `${share}%` }} />
                                <span className="bar-extra" style={{ width: `${extra}%` }} />
                              </span>
                            </span>
                          </>
                        )}
                      </td>
                      <td>
                        {line.amount === null || line.gap === null ? (
                          <span className="bill-note">—</span>
                        ) : line.cheapest ? (
                          <span className="bill-note">{t.cheapest}</span>
                        ) : (
                          <span className="bill-amount">{fill(t.gapAmount, { amount: formatMoney(line.gap, line.currency) })}</span>
                        )}
                      </td>
                      <td>
                        <time dateTime={line.checkedAt}>{line.checkedAt}</time>
                        <a
                          className="quiet-link bill-source"
                          href={line.sourceUrl}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {t.source}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="slip__fresh">价格是 {freshDate} 核对的；要看今天的，用今日核价。</p>
          </div>
        ) : null}
        {bill ? <OfferCard moment="result" offer={ENTRY_OFFER} title="今日核价" bullets={PACK_BULLETS} /> : null}
        {bill ? (
          <p className="tool-feedback">
            这张账单和你在站方价格页看到的对得上吗？对不上、或有想补的站，<a href="/contact/">写一封信告诉我们</a>，我们照着改。
          </p>
        ) : null}
      </div>

      <div
        className="bill-total"
        data-capability="multi-month-total"
        data-operation="tool-spec"
        data-state={error ? "error" : bill ? "success" : "idle"}
      >
        <div className="bill-total__head">
          <h3>
            {t.totalsTitle}
            {bill ? <> · {fill(t.monthsUnit, { n: bill.months })}</> : null}
          </h3>
        </div>
        <div className="desk__actions">
          <button
            type="button"
            className={ready ? "btn btn--primary" : "btn btn--primary is-waiting"}
            onClick={start}
            data-jtbd-action
            data-tool-start="multi-month-total"
          >
            {ready ? t.start : t.startNotReady}
          </button>
        </div>
        <div data-tool-output="multi-month-total">
          {error ? (
            <p className="field__error" role="alert">{error}</p>
          ) : bill ? (
            <ul>
              {bill.totals
                .filter((line) => line.amount !== null)
                .map((line) => (
                  <li key={line.siteId}>
                    <span>{line.siteName}</span>
                    <span className="bill-amount">{formatMoney(line.amount as number, line.currency)}</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="slip__empty">{t.totalsEmpty}</p>
          )}
        </div>
      </div>
    </section>
  );
}
