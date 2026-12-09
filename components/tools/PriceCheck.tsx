"use client";

import { useState } from "react";
import type { UiStrings } from "../../lib/ui-strings";

type CheckResult = {
  site?: string;
  siteName?: string;
  model?: string;
  unit?: string;
  price?: string;
  currency?: string;
  quote?: string;
  fetchedAt?: string;
  sourceUrl?: string;
  snapshot?: boolean;
  status?: string;
};

const OPTIONS = [
  { value: "relayswitch", label: "RelaySwitch", free: true },
  { value: "crazyrouter", label: "Crazyrouter", free: false },
];

export function PriceCheck({ strings }: { strings: UiStrings }) {
  const t = strings.check;
  const [site, setSite] = useState("relayswitch");
  const [state, setState] = useState<"idle" | "working" | "done" | "error" | "unavailable">("idle");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [message, setMessage] = useState("");

  async function run() {
    setState("working");
    setMessage("");
    setResult(null);
    try {
      const response = await fetch("/api/price-check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ site }),
      });
      const data = (await response.json().catch(() => ({}))) as CheckResult & { message?: string; error?: string };
      if ((data as any).notConnected || (data as any).ok === false) {
        setState("unavailable");
        setMessage(data.message || t.errorGeneric);
        return;
      }
      if (!response.ok) {
        setState("error");
        setMessage(data.message || t.errorGeneric);
        return;
      }
      setResult(data);
      setState("done");
    } catch {
      setState("error");
      setMessage(t.errorGeneric);
    }
  }

  return (
    <div className="check" data-capability="cloud-price-check" data-operation="tool-spec" data-state={state === "done" ? "success" : state}>
      <div className="check__form">
        <div className="field">
          <label htmlFor="site">{t.site}</label>
          <select id="site" data-tool-input="site" name="site" data-input="site" value={site} onChange={(event) => setSite(event.target.value)}>
            {OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="desk__actions">
          <button type="button" className="btn btn--primary" onClick={run} aria-busy={state === "working"} data-jtbd-action data-tool-start="cloud-price-check">
            {state === "working" ? t.working : t.start}
          </button>
        </div>
      </div>
      {state === "idle" ? null : (
      <div className="check-result" aria-live="polite">
        {state === "working" ? (
          <div className="progress" role="progressbar" aria-label={t.working} aria-valuemin={0} aria-valuemax={100} aria-valuenow={60}>
            <span className="progress__label">{t.working}</span>
            <span className="progress__bar">
              <span className="progress__fill" />
            </span>
          </div>
        ) : null}
        {state === "unavailable" ? (
          <p className="check-note" role="status">
            {message}
          </p>
        ) : null}
        {state === "error" ? (
          <p className="check-error" role="status">
            {message}
          </p>
        ) : null}
        {state === "done" && result ? (
          <div className="slip" data-tool-output="price-check">
            <h3>
              {t.result}：{result.siteName ?? result.site}
            </h3>
            <dl>
              <dt>{t.unit}</dt>
              <dd>
                {result.price ? `${result.price}${result.unit ? ` / ${result.unit}` : ""}` : t.errorGeneric}
                {result.model ? ` · ${result.model}` : ""}
              </dd>
              <dt>{t.fetchedAt}</dt>
              <dd>
                <time dateTime={result.fetchedAt}>{result.fetchedAt}</time>
              </dd>
              <dt>{t.quote}</dt>
              <dd>{result.quote ? `“${result.quote}”` : "—"}</dd>
            </dl>
            {result.snapshot ? <p className="bill-note">{t.snapshot}</p> : null}
            {result.sourceUrl ? (
              <a className="quiet-link" href={result.sourceUrl} rel="noopener noreferrer" target="_blank">
                {strings.common.readSource}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
      )}
    </div>
  );
}
