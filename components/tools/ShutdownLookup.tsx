"use client";

import { useState, type FormEvent } from "react";
import { track } from "../../lib/shipsite-events";
import { SHUTDOWN_RECORDS } from "../../lib/shutdown-records";

export type ShutdownLookupStrings = {
  label: string;
  placeholder: string;
  action: string;
  hint: string;
  noRecords: string;
  noMatch: string;
};

// /shutdowns/' 查记录 card: one search box plus a quiet button; the record
// table below filters as the visitor queries. An instant dataset-query — the
// root is marked data-shipsite-manual-tasks and this handler reports the
// task start and its actual outcome itself.
export function ShutdownLookup({ strings }: { strings: ShutdownLookupStrings }) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<"idle" | "done">("idle");
  const [matches, setMatches] = useState<typeof SHUTDOWN_RECORDS>([]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim().toLowerCase();
    const found = q
      ? SHUTDOWN_RECORDS.filter((r) => r.station.toLowerCase().includes(q))
      : SHUTDOWN_RECORDS.slice();
    track("task_start", { capability: "shutdown-lookup", operation: "dataset-query" });
    setMatches(found);
    setState("done");
    // A valid query with zero matches is a completed lookup, not an error:
    // one start, one final outcome, results counted honestly.
    track("task_complete", { capability: "shutdown-lookup", operation: "dataset-query", results: found.length });
  }

  return (
    <div
      className="sd-lookup"
      data-capability="shutdown-lookup"
      data-operation="dataset-query"
      data-state={state}
      data-shipsite-manual-tasks
    >
      <form className="sd-lookup__row" role="search" onSubmit={onSubmit}>
        <label className="sd-lookup__label" htmlFor="shutdown-q">
          {strings.label}
        </label>
        <input
          id="shutdown-q"
          className="sd-lookup__input"
          type="search"
          name="q"
          placeholder={strings.placeholder}
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn--ghost" type="submit">
          {strings.action}
        </button>
      </form>
      <p className="sd-lookup__hint">{strings.hint}</p>
      <div className="sd-lookup__result" data-tool-output="shutdown-records" role="status" aria-live="polite" data-state={state}>
        {state === "done" ? (
          SHUTDOWN_RECORDS.length === 0 ? (
            <p className="sd-empty">{strings.noRecords}</p>
          ) : matches.length === 0 ? (
            <p className="sd-empty">{strings.noMatch}</p>
          ) : (
            <div className="ss-scroll">
              <table className="snap-table">
                <caption>{strings.label}</caption>
                <thead>
                  <tr>
                    <th scope="col">平台名</th>
                    <th scope="col">日期</th>
                    <th scope="col">状态</th>
                    <th scope="col">余额处理</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((r) => (
                    <tr key={r.station + r.date}>
                      <td data-label="平台名">
                        <span className="cell-name">
                          <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">
                            {r.station}
                          </a>
                        </span>
                      </td>
                      <td data-label="日期" className="num">
                        <time dateTime={r.date}>{r.date}</time>
                      </td>
                      <td data-label="状态">
                        <span className="stamp">{r.status}</span>
                      </td>
                      <td data-label="余额处理">{r.balance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
