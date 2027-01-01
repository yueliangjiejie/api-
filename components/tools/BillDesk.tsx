"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  TOKEN_MODELS,
  UNIT_KINDS,
  UNIT_OPTION_KEY,
  UNIT_WORD_KEY,
  computeTokenBill,
  computeUnitBill,
  formatMoney,
  formatNumber,
  type BillLine,
  type UnitId,
} from "../../lib/price-data";
import { fill, type UiStrings } from "../../lib/ui-strings";

type Mode = "tok" | "gen";
type BillState = "idle" | "working" | "success" | "error";

type Ledger = {
  title: string;
  usage: string;
  lines: BillLine[];
  verifiedCount: number;
  unverifiedCount: number;
  max: number | null;
  min: number | null;
};

export default function BillDesk({ strings }: { strings: UiStrings["bill"] }) {
  const [mode, setMode] = useState<Mode>("tok");
  const [modelId, setModelId] = useState<string>(TOKEN_MODELS[0]?.id ?? "");
  const [inTok, setInTok] = useState("1000000");
  const [outTok, setOutTok] = useState("500000");
  const [unitId, setUnitId] = useState<UnitId>(UNIT_KINDS[0]);
  const [qty, setQty] = useState("100");
  const [inTokError, setInTokError] = useState<string | null>(null);
  const [outTokError, setOutTokError] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const buildTokLedger = useCallback((mid: string, inNum: number, outNum: number): Ledger | null => {
    const bill = computeTokenBill(mid, inNum, outNum);
    if (!bill) return null;
    return {
      title: strings.outputLabel,
      usage: fill(strings.usageLine, { model: bill.model, input: formatNumber(inNum), output: formatNumber(outNum) }),
      lines: bill.lines,
      verifiedCount: bill.verifiedCount,
      unverifiedCount: bill.unverifiedCount,
      max: bill.max,
      min: bill.min,
    };
  }, [strings]);
  /** 首屏即出真实账单：按已填好的默认输入/输出 token 数在打开时就算好，不等点击。 */
  const [ledger, setLedger] = useState<Ledger | null>(() =>
    buildTokLedger(TOKEN_MODELS[0]?.id ?? "", Number("1000000"), Number("500000")),
  );
  const [state, setState] = useState<BillState>(ledger ? "success" : "idle");
  const [saveError, setSaveError] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const skipInitialScroll = useRef(ledger !== null);

  const submit = useCallback(() => {
    setSaveError(false);
    setState("working");
    if (mode === "tok") {
      const inNum = Number(inTok);
      const outNum = Number(outTok);
      const inMissing = inTok.trim() === "";
      const outMissing = outTok.trim() === "";
      const inBad = inMissing || !Number.isFinite(inNum) || inNum < 0;
      const outBad = outMissing || !Number.isFinite(outNum) || outNum < 0;
      setQtyError(null);
      if (inBad || outBad) {
        setInTokError(inMissing ? strings.errorInput : strings.errorInInvalid);
        setOutTokError(outMissing ? strings.errorOutput : strings.errorOutInvalid);
        setState("error");
        return;
      }
      setInTokError(null);
      setOutTokError(null);
      const bill = buildTokLedger(modelId, inNum, outNum);
      if (!bill) return;
      setLedger(bill);
      setState("success");
      return;
    }
    const qtyNum = Number(qty);
    const qtyMissing = qty.trim() === "";
    const qtyBad = qtyMissing || !Number.isFinite(qtyNum) || qtyNum < 0;
    setInTokError(null);
    setOutTokError(null);
    if (qtyBad) {
      setQtyError(strings.errorQty);
      setState("error");
      return;
    }
    setQtyError(null);
    const bill = computeUnitBill(unitId, qtyNum);
    if (!bill) return;
    const units = `${formatNumber(qtyNum)} ${strings[UNIT_WORD_KEY[unitId]]}`;
    setLedger({
      title: strings.genOutputLabel,
      usage: fill(strings.genUsageLine, { model: bill.anchor, units }),
      lines: bill.lines,
      verifiedCount: bill.verifiedCount,
      unverifiedCount: bill.unverifiedCount,
      max: bill.max,
      min: bill.min,
    });
    setState("success");
  }, [mode, inTok, outTok, qty, modelId, unitId, strings]);

  /** 结果渲染提交后再滚动：手机上把账单滚到视口顶部，桌面只做最小滚动。 */
  useEffect(() => {
    if (!ledger) return;
    if (skipInitialScroll.current) {
      skipInitialScroll.current = false;
      return;
    }
    resultRef.current?.scrollIntoView({
      block: matchMedia("(max-width: 640px)").matches ? "start" : "nearest",
      behavior: "auto",
    });
  }, [ledger]);

  /** 把当前账单画成一张票据纸图片并下载；失败只报错，不清掉已出的账单。 */
  const saveImage = useCallback(() => {
    if (!ledger) return;
    setSaveError(false);
    try {
      const scale = 2;
      const width = 760;
      const pad = 32;
      const rowH = 42;
      const height = pad * 2 + 120 + ledger.lines.length * rowH + 96;
      const canvas = document.createElement("canvas");
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no-2d");
      ctx.scale(scale, scale);
      ctx.fillStyle = "#263a48";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#1e303d";
      ctx.font = "700 21px 'PingFang SC','Microsoft YaHei',sans-serif";
      ctx.fillText(strings.title, pad, pad + 6);
      ctx.font = "400 14px 'PingFang SC','Microsoft YaHei',sans-serif";
      ctx.fillText(ledger.usage, pad, pad + 40);
      let y = pad + 78;
      ctx.font = "600 13px 'PingFang SC','Microsoft YaHei',sans-serif";
      ctx.fillText(strings.station, pad, y);
      ctx.fillText(strings.monthly, 330, y);
      ctx.fillText(strings.gap, 500, y);
      ctx.fillText(strings.checked, 610, y);
      for (const line of ledger.lines) {
        y += rowH;
        ctx.fillStyle = line.verified ? "#1e303d" : "#8A8375";
        ctx.font = "600 15px 'PingFang SC','Microsoft YaHei',sans-serif";
        ctx.fillText(line.site.name, pad, y);
        if (line.verified && line.amount !== null) {
          ctx.fillText(formatMoney(line.amount), 330, y);
          ctx.fillText(line.gap !== null ? `+${formatMoney(line.gap)}` : "—", 500, y);
          ctx.fillText(line.checkedAt ?? "", 610, y);
        } else {
          ctx.fillText(strings.unverified, 330, y);
          ctx.fillText("—", 500, y);
          ctx.fillText("—", 610, y);
        }
      }
      y += rowH + 6;
      ctx.fillStyle = "#1e303d";
      ctx.font = "400 13px 'PingFang SC','Microsoft YaHei',sans-serif";
      ctx.fillText(fill(strings.summary, { count: ledger.verifiedCount, unverified: ledger.unverifiedCount }), pad, y);
      ctx.fillStyle = "#8A8375";
      ctx.fillText(strings.statusLine, pad, y + 26);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "bill.png";
      link.click();
    } catch {
      setSaveError(true);
    }
  }, [ledger, strings]);

  const unitWord = strings[UNIT_WORD_KEY[unitId]];

  return (
    <div className="bd" data-capability="token-bill-compare" data-also="token-bill gen-bill" data-operation="bill" data-state={state}>
      <div className="bd-mode" role="radiogroup" aria-label={strings.modeLabel}>
        <button type="button" className="bd-mode__btn" role="radio" aria-checked={mode === "tok"} onClick={() => setMode("tok")}>
          {strings.modeToken}
        </button>
        <button type="button" className="bd-mode__btn" role="radio" aria-checked={mode === "gen"} onClick={() => setMode("gen")}>
          {strings.modeGen}
        </button>
      </div>

      <div className={`bd-fields bd-fields--tok${mode === "tok" ? " is-on" : " is-idle"}`}>
        <div className="bd-field">
          <label htmlFor="intok">{strings.inputTokens}</label>
          <input
            id="intok"
            data-tool-input="input-tokens"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={inTok}
            placeholder={strings.phIn}
            onFocus={() => setMode("tok")}
            onChange={(event) => {
              setInTok(event.target.value);
              setMode("tok");
              if (inTokError) setInTokError(null);
            }}
            aria-invalid={inTokError ? true : undefined}
            aria-describedby={inTokError ? "intok-error" : undefined}
          />
          {inTokError ? (
            <p className="bd-error" id="intok-error">
              {inTokError}
            </p>
          ) : null}
        </div>
        <div className="bd-field">
          <label htmlFor="outtok">{strings.outputTokens}</label>
          <input
            id="outtok"
            data-tool-input="output-tokens"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={outTok}
            placeholder={strings.phOut}
            onFocus={() => setMode("tok")}
            onChange={(event) => {
              setOutTok(event.target.value);
              setMode("tok");
              if (outTokError) setOutTokError(null);
            }}
            aria-invalid={outTokError ? true : undefined}
            aria-describedby={outTokError ? "outtok-error" : undefined}
          />
          {outTokError ? (
            <p className="bd-error" id="outtok-error">
              {outTokError}
            </p>
          ) : null}
        </div>
        <p className="bd-hint">{strings.unitHint}</p>
      </div>

      <div className={`bd-fields bd-fields--gen${mode === "gen" ? " is-on" : " is-idle"}`}>
        <div className="bd-field">
          <label htmlFor="genmodel">{strings.genModel}</label>
          <select
            id="genmodel"
            data-tool-input="genmodel"
            value={unitId}
            onFocus={() => setMode("gen")}
            onChange={(event) => {
              setUnitId(event.target.value as UnitId);
              setMode("gen");
            }}
          >
            {UNIT_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {strings[UNIT_OPTION_KEY[kind]]}
              </option>
            ))}
          </select>
        </div>
        <div className="bd-field bd-field--qty">
          <label htmlFor="genqty">{strings.genQty}</label>
          <div className="bd-qtyrow">
            <input
              id="genqty"
              data-tool-input="genqty"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={qty}
              placeholder={strings.phQty}
              onFocus={() => setMode("gen")}
              onChange={(event) => {
                setQty(event.target.value);
                setMode("gen");
                if (qtyError) setQtyError(null);
              }}
              aria-invalid={qtyError ? true : undefined}
              aria-describedby={qtyError ? "genqty-error" : undefined}
            />
            <span className="bd-unit" aria-live="polite">
              {fill(strings.unitSpan, { unit: unitWord })}
            </span>
          </div>
          {qtyError ? (
            <p className="bd-error" id="genqty-error">
              {qtyError}
            </p>
          ) : (
            <p className="bd-hint">{strings.qtyHint}</p>
          )}
        </div>
      </div>

      <button type="button" className="btn btn--primary bd-start" data-jtbd-action onClick={submit}>
        {strings.start}
      </button>
      <p className="bd-status">{strings.statusLine}</p>

      <div ref={resultRef} className="bd-result" data-tool-output aria-live="polite" hidden={!ledger && state !== "error"}>
        {state === "error" ? (
          <p className="bd-error" role="alert">
            {[inTokError, outTokError, qtyError].filter(Boolean).join(" ")}
          </p>
        ) : null}
        {ledger ? (
          <>
            <h3 className="bd-result__title">{ledger.title}</h3>
            <p className="bd-result__usage">{ledger.usage}</p>
            <div className="ss-scroll">
              <table className="bd-ledger">
                <thead>
                  <tr>
                    <th scope="col">{strings.station}</th>
                    <th scope="col">{strings.monthly}</th>
                    <th scope="col">{strings.gap}</th>
                    <th scope="col">{strings.checked}</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.lines.map((line) => (
                    <tr key={line.site.id} className={line.verified ? "" : "is-unverified"}>
                      <th scope="row" className="bd-site">
                        <a
                          className="bd-site__name"
                          href={line.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {line.site.name}
                        </a>
                        {!line.verified && line.note ? <span className="bd-site__note">{line.note}</span> : null}
                      </th>
                      {line.verified && line.amount !== null ? (
                        <>
                          <td className="bd-amount">
                            <span className="bd-barwrap" aria-hidden="true">
                              <span
                                className="bd-bar"
                                style={{
                                  width: ledger.max
                                    ? `${Math.max((line.amount / ledger.max) * 100, 4)}%`
                                    : "0%",
                                }}
                              >
                                {line.gap !== null && line.amount > 0 ? (
                                  <span
                                    className="bd-bar__diff"
                                    style={{ width: `${Math.min((line.gap / line.amount) * 100, 100)}%` }}
                                  />
                                ) : null}
                              </span>
                            </span>
                            <span className="bd-money">{formatMoney(line.amount)}</span>
                            {line.cheapest ? <span className="bd-tag">{strings.cheapest}</span> : null}
                          </td>
                          <td className="bd-gap">
                            {line.gap !== null ? fill(strings.gapAmount, { amount: formatMoney(line.gap) }) : "—"}
                          </td>
                          <td className="bd-date">
                            <time dateTime={line.checkedAt ?? undefined}>{line.checkedAt}</time>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="bd-amount">
                            <span className="bd-barwrap" aria-hidden="true" />
                            <span className="bd-unverified">{strings.unverified}</span>
                          </td>
                          <td className="bd-gap">—</td>
                          <td className="bd-date">—</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="bd-summary">
              {fill(strings.summary, { count: ledger.verifiedCount, unverified: ledger.unverifiedCount })}
            </p>
            <div className="bd-result__actions">
              <button type="button" className="btn btn--ghost" onClick={saveImage}>
                {strings.savePng}
              </button>
            </div>
            {saveError ? (
              <p className="bd-error" role="alert">
                {strings.saveError}
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
