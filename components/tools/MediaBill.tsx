"use client";

import { fill } from "../../lib/ui-strings";

import { OfferCard, ENTRY_OFFER, PACK_BULLETS } from "../Paywall";

import { useState } from "react";
import { MEDIA_MODELS, computeUnitBill, formatMoney, formatNumber, formatUnitPrice, type UnitBill } from "../../lib/price-data";
import { useToolRun } from "../../lib/use-tool-run";
import type { UiStrings } from "../../lib/ui-strings";

export function MediaBill({ strings }: { strings: UiStrings }) {
  const t = strings.media;
  const [model, setModel] = useState(MEDIA_MODELS[0].id);
  const [units, setUnits] = useState("");
  const [hasRun, setHasRun] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 与对账台同一业务语义：点开始经 working 态收尾，kit 记 task_start 与
  // task_complete，各一次、对应一次确认的运行。
  const { working, begin } = useToolRun(() => {});

  const unitsNum = Number(units);
  const filled = units.trim().length > 0;
  const numeric = Number.isFinite(unitsNum) && unitsNum >= 0;
  const ready = filled && numeric;

  let bill: UnitBill | null = null;
  if (hasRun && ready) bill = computeUnitBill(model, unitsNum);

  function start() {
    if (!filled) {
      setHasRun(false);
      setError(t.errorUnits);
      document.getElementById("media-units")?.focus();
      return;
    }
    if (!numeric) {
      setHasRun(false);
      setError(t.errorInvalid);
      return;
    }
    setError(null);
    setHasRun(true);
    begin();
  }

  return (
    <section className="desk desk--compact" id="media-bill" aria-labelledby="media-title" data-capability="output-unit-bill" data-operation="tool-spec" data-state={error ? "error" : working ? "working" : hasRun && ready ? "success" : "idle"}>
      <div className="desk__head">
        <h2 id="media-title">{t.title}</h2>
        <p className="desk__note">{t.intro}</p>
      </div>
      <div className="desk__form">
        <div className="field">
          <label htmlFor="media-model">{t.model}</label>
          <select id="media-model" data-tool-input="media-model" name="media-model" value={model} onChange={(event) => setModel(event.target.value)}>
            {MEDIA_MODELS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="monthly-units">{t.units}</label>
          <input
            id="monthly-units" data-tool-input="monthly-units"
            name="monthly-units" data-input="monthly-units"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            placeholder="500"
            value={units}
            onChange={(event) => setUnits(event.target.value)}
            aria-invalid={error !== null ? true : undefined}
          />
        </div>
        {error ? (
          <p className="field__error" role="alert" data-tool-output="media-bill">
            {error}
          </p>
        ) : null}
        <div className="desk__actions">
          <button type="button" className={ready ? "btn btn--primary" : "btn btn--primary is-waiting"} onClick={start} data-jtbd-action data-tool-start="output-unit-bill">
            {working ? t.working : t.start}
          </button>
        </div>
      </div>
      <div className="desk__results">
        {bill ? (
          <div className="slip" data-tool-output="media-bill">
            <p className="slip__meta">{fill(t.summary, { model: bill.modelName, units: `${formatNumber(bill.units)} ${bill.unit}` })}</p>
            <table className="bill-table">
              <thead>
                <tr>
                  <th scope="col">{strings.bill.station}</th>
                  <th scope="col">{t.perUnit}</th>
                  <th scope="col">{t.total}</th>
                  <th scope="col">{t.checked}</th>
                </tr>
              </thead>
              <tbody>
                {bill.lines.map((line) => (
                  <tr key={line.siteId}>
                    <th scope="row">
                      {line.siteName}
                      {line.cheapest ? <span className="tag">{t.cheapest}</span> : null}
                    </th>
                    <td>
                      {line.perUnit === null ? (
                        <span className="tag tag--muted">{t.unverified}</span>
                      ) : (
                        fill(t.unitPrice, { price: formatUnitPrice(line.perUnit, line.currency), unit: line.unit })
                      )}
                    </td>
                    <td>{line.amount === null ? <span className="bill-note">—</span> : <span className="bill-amount">{formatMoney(line.amount, line.currency)}</span>}</td>
                    <td>
                      <time dateTime={line.checkedAt}>{line.checkedAt}</time>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {bill.lines.some((line) => line.note) ? (
              <p className="bill-note">{bill.lines.find((line) => line.note)?.note}</p>
            ) : null}
          </div>
        ) : (
          <p className="slip__empty">{t.noResult}</p>
        )}
        {bill ? (
          <OfferCard moment="result" offer={ENTRY_OFFER} title="带出处的导出" bullets={PACK_BULLETS} />
        ) : null}
        {bill ? (
          <p className="tool-feedback">
            这张账单对得上你手头的账吗？对不上，<a href="/contact/">写一封信告诉我们</a>，我们照着改。
          </p>
        ) : null}
      </div>
    </section>
  );
}
