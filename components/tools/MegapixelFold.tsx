"use client";

import { useState } from "react";
import type { FoldStrings } from "../../lib/ui-strings-extra";

const SIZES = [
  { value: "1024x1024", label: "1024 × 1024", mp: 1.048576 },
  { value: "1536x1024", label: "1536 × 1024", mp: 1.572864 },
  { value: "2048x2048", label: "2048 × 2048", mp: 4.194304 },
  { value: "3840x2160", label: "3840 × 2160", mp: 8.2944 },
];

export function MegapixelFold({ strings }: { strings: FoldStrings }) {
  const [count, setCount] = useState("");
  const [size, setSize] = useState(SIZES[0].value);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filled = count.trim() !== "";
  const n = Number(count);
  const valid = filled && Number.isFinite(n) && n >= 0;

  function run() {
    if (!valid) {
      setError(strings.error);
      setResult(null);
      return;
    }
    const chosen = SIZES.find((s) => s.value === size) ?? SIZES[0];
    setError(null);
    setResult(`${(n * chosen.mp).toFixed(2)} 百万像素`);
  }

  return (
    <div className="fold">
      <div className="fold__copy">
        <h3>{strings.title}</h3>
        <p>{strings.intro}</p>
      </div>
      <div className="fold__form">
        <div className="field">
          <label htmlFor="fold-count">{strings.count}</label>
          <input
            id="fold-count"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            value={count}
            onChange={(e) => {
              setCount(e.target.value);
              if (e.target.value.trim() === "") setError(null);
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="fold-size">{strings.size}</label>
          <select id="fold-size" value={size} onChange={(e) => setSize(e.target.value)}>
            {SIZES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn--primary" type="button" aria-disabled={!valid} onClick={run}>
          {strings.start}
        </button>
      </div>
      <p className="fold__out" role="status" aria-live="polite">
        <span className="fold__label">{strings.result}</span>
        <strong>{result ?? "—"}</strong>
      </p>
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
