"use client";

// The home page's price calculator (capability monthly-bill-checker): two
// monthly token counts in, one row per bundled station price out — amount,
// the gap to the cheapest checked figure, the source link and the check
// date. Everything computes in the browser; nothing uploads.

import { useCallback, useRef, useState } from "react";
import { track } from "../../lib/shipsite-events";
import {
  computeHomeBill,
  formatMoney,
  formatTokens,
  type BillLine,
} from "../../lib/price-data";
import { fill, type UiStrings } from "../../lib/ui-strings";

type ToolState = "idle" | "working" | "success" | "error";
type Bill = { input: string; output: string; lines: BillLine[] };

export default function BillDesk({ strings }: { strings: UiStrings["bill"] }) {
  const [inTok, setInTok] = useState("2000000");
  const [outTok, setOutTok] = useState("1000000");
  const [state, setState] = useState<ToolState>("idle");
  const [inErr, setInErr] = useState<string | null>(null);
  const [outErr, setOutErr] = useState<string | null>(null);
  const [bill, setBill] = useState<Bill | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const submit = useCallback(() => {
    track("task_start", { capability: "monthly-bill-checker" });
    const rawIn = inTok.trim();
    const rawOut = outTok.trim();
    const inMissing = rawIn === "";
    const outMissing = rawOut === "";
    const inNum = Number(rawIn);
    const outNum = Number(rawOut);
    const inBad = !inMissing && (!Number.isFinite(inNum) || inNum < 0);
    const outBad = !outMissing && (!Number.isFinite(outNum) || outNum < 0);
    const nextInErr = inMissing
      ? strings.errorInput
      : inBad
        ? strings.errorInInvalid
        : null;
    const nextOutErr = outMissing
      ? strings.errorOutput
      : outBad
        ? strings.errorOutInvalid
        : null;
    setInErr(nextInErr);
    setOutErr(nextOutErr);
    if (nextInErr || nextOutErr) {
      setBill(null);
      setState("error");
      track("task_error", {
        capability: "monthly-bill-checker",
        reason: nextInErr && nextOutErr ? "both_inputs" : nextInErr ? "input_tokens" : "output_tokens",
      });
      return;
    }
    setBill({
      input: formatTokens(inNum),
      output: formatTokens(outNum),
      lines: computeHomeBill(inNum, outNum),
    });
    setState("success");
    track("task_complete", { capability: "monthly-bill-checker" });
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 760px)").matches
    ) {
      resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [inTok, outTok, strings]);

  const clearIn = () => {
    setInErr(null);
    if (state === "error") setState("idle");
  };
  const clearOut = () => {
    setOutErr(null);
    if (state === "error") setState("idle");
  };

  return (
    <div
      className="bd"
      data-capability="monthly-bill-checker"
      data-operation="tool-spec"
      data-state={state}
      data-shipsite-manual-tasks=""
    >
      <form
        className="bd-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="bd-field">
          <label className="bd-label" htmlFor="bd-intok">
            {strings.inputTokens}
          </label>
          <div className="bd-inputrow">
            <input
              id="bd-intok"
              className={inErr ? "bd-input is-invalid" : "bd-input"}
              data-tool-input="monthly-input-tokens"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={inTok}
              placeholder={strings.phIn}
              aria-invalid={inErr ? true : undefined}
              aria-describedby={inErr ? "bd-intok-err" : undefined}
              onChange={(event) => {
                setInTok(event.target.value);
                if (inErr) clearIn();
              }}
            />
            <span className="bd-unit" aria-hidden="true">
              token
            </span>
          </div>
          {inErr ? (
            <p className="bd-fielderror" id="bd-intok-err">
              {inErr}
            </p>
          ) : null}
        </div>

        <div className="bd-field">
          <label className="bd-label" htmlFor="bd-outtok">
            {strings.outputTokens}
          </label>
          <div className="bd-inputrow">
            <input
              id="bd-outtok"
              className={outErr ? "bd-input is-invalid" : "bd-input"}
              data-tool-input="monthly-output-tokens"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={outTok}
              placeholder={strings.phOut}
              aria-invalid={outErr ? true : undefined}
              aria-describedby={outErr ? "bd-outtok-err" : undefined}
              onChange={(event) => {
                setOutTok(event.target.value);
                if (outErr) clearOut();
              }}
            />
            <span className="bd-unit" aria-hidden="true">
              token
            </span>
          </div>
          {outErr ? (
            <p className="bd-fielderror" id="bd-outtok-err">
              {outErr}
            </p>
          ) : null}
        </div>

        <p className="bd-unit-hint">{strings.unitHint}</p>

        <div className="capability-actions">
          <button type="submit" className="btn btn--primary bd-start" data-jtbd-action>
            {strings.start}
          </button>
        </div>
            </form>

      <div
        ref={resultRef}
        className="bd-result"
        data-tool-output
        aria-live="polite"
        role="status"
        hidden={!bill && state !== "error"}
      >
        {!bill && state === "error" ? (
          <div className="bd-ledger bd-ledger--error">
            <p className="bd-result__error">
              {inErr && outErr
                ? `${inErr} ${outErr}`
                : (inErr ?? outErr ?? "")}
            </p>
          </div>
        ) : null}
        {bill ? (
          <div className="bd-ledger">
            <h3 className="bd-result__title">{strings.outputLabel}</h3>
            <p className="bd-result__usage">
              {fill(strings.usageLine, { input: bill.input, output: bill.output })}
            </p>
            <ol className="bd-rows" aria-label={strings.ledgerAria}>
              {bill.lines.map((line, i) => (
                <li
                  key={line.id}
                  className={line.amount === null ? "bd-row bd-row--unverified" : "bd-row"}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="bd-row__who">
                    <a
                      className="bd-row__site"
                      href={line.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {line.site}
                    </a>
                    <span className="bd-row__model">{line.model}</span>
                  </div>
                  {line.amount !== null ? (
                    <div className="bd-row__figures">
                      <span className="bd-row__amount">{formatMoney(line.amount)}</span>
                      <span className="bd-row__gap">
                        {line.cheapest ? (
                          <span className="bd-stamp">{strings.cheapest}</span>
                        ) : (
                          fill(strings.gapAmount, { amount: formatMoney(line.gap ?? 0) })
                        )}
                      </span>
                      <span className="bd-row__checked">
                        {line.checkedAt ? (
                          <>
                            <time dateTime={line.checkedAt}>{line.checkedAt}</time>
                            {line.dateNote ? <em className="bd-row__note">{line.dateNote}</em> : null}
                          </>
                        ) : (
                          "—"
                        )}
                      </span>
                    </div>
                  ) : (
                    <div className="bd-row__figures">
                      <span className="bd-stamp">{strings.unverified}</span>
                      {line.unverifiedNote ? (
                        <span className="bd-row__why">{line.unverifiedNote}</span>
                      ) : null}
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <p className="bd-result__summary">
              {fill(strings.summary, {
                count: bill.lines.filter((line) => line.amount !== null).length,
                unverified: bill.lines.filter((line) => line.amount === null).length,
              })}
            </p>
          </div>
        ) : null}
      </div>
      <p className="bd-status">{strings.statusLine}</p>
    </div>
  );
}
