"use client";

import { useMemo, useState } from "react";
import type { FinderStrings } from "../../lib/ui-strings-extra";
import { fill } from "../../lib/ui-strings";

type Row = { cells: string[] };

function isUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

export function PriceFinder({
  columns,
  rows,
  checkedAt,
  strings,
}: {
  columns: string[];
  rows: Row[];
  checkedAt: string | null;
  strings: FinderStrings;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const tooShort = needle.length === 1;

  const visible = useMemo(() => {
    if (needle.length < 2) return rows;
    return rows.filter((row) => row.cells.join(" ").toLowerCase().includes(needle));
  }, [needle, rows]);

  const sourceIndex = columns.findIndex((c) => c.includes("出处") || c.toLowerCase().includes("source"));
  const dateIndex = columns.findIndex((c) => c.includes("日期") || c.toLowerCase().includes("checked"));

  return (
    <div className="finder">
      <div className="field field--inline">
        <label htmlFor="price-filter">{strings.label}</label>
        <input
          id="price-filter"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />
        <p className="field__hint">{strings.hint}</p>
      </div>
      <p className="finder__count" aria-live="polite">
        {tooShort ? strings.short : fill(strings.count, { n: visible.length })}
      </p>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, r) => (
              <tr key={r}>
                {row.cells.map((cell, c) => {
                  if (c === sourceIndex) {
                    const href = isUrl(cell) ? cell : `https://${cell.replace(/^\/+/, "")}`;
                    return (
                      <td key={c}>
                        <a className="quiet-link" href={href} rel="noopener noreferrer" target="_blank">
                          {cell}
                        </a>
                      </td>
                    );
                  }
                  if (c === dateIndex && /^\d{4}-\d{2}-\d{2}/.test(cell)) {
                    return (
                      <td key={c}>
                        <time dateTime={cell}>{cell}</time>
                      </td>
                    );
                  }
                  return <td key={c}>{cell}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible.length === 0 && !tooShort ? (
        <p className="finder__empty">
          {strings.empty} <a className="quiet-link" href="/contact/">{strings.contact}</a>
        </p>
      ) : null}

      {checkedAt ? (
        <p className="bill-note">
          {strings.checked}：<time dateTime={checkedAt}>{checkedAt}</time>
        </p>
      ) : null}
    </div>
  );
}
