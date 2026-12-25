"use client";

import { fill } from "../../lib/ui-strings";

import { useState } from "react";
import { track } from "../../lib/shipsite-events";
import { useToolRun } from "../../lib/use-tool-run";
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

// 存图：把当前账单按真实数据画在一张票据画布上，按下时才生成文件。
// 画的就是结果区那一张账单（模型、用量、逐站月账单、差额、核对日）。
function drawBillPng(bill: TokenBill, inNum: number, outNum: number, title: string): HTMLCanvasElement {
  const scale = 2;
  const width = 760;
  const rowH = 44;
  const totalLines = bill.months > 1 ? bill.totals.filter((line) => line.amount !== null).length : 0;
  const height = 150 + bill.monthly.length * rowH + (totalLines > 0 ? 88 + totalLines * 32 : 0) + 56;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-2d-context");
  ctx.scale(scale, scale);
  const ink = "#26211B";
  const muted = "#6F6557";
  const font = (weight: string, size: number) =>
    `${weight} ${size}px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`;

  ctx.fillStyle = "#F6F1E7";
  ctx.fillRect(0, 0, width, height);

  let y = 56;
  ctx.fillStyle = ink;
  ctx.font = font("700", 26);
  ctx.fillText(title, 40, y);
  y += 34;
  ctx.font = font("400", 15);
  ctx.fillStyle = muted;
  ctx.fillText(
    `模型 ${bill.modelName} · 输入 ${formatNumber(inNum)} · 输出 ${formatNumber(outNum)} · ${bill.months} 个月`,
    40,
    y,
  );
  y += 42;

  ctx.fillStyle = ink;
  ctx.font = font("600", 13);
  ctx.fillText("中转站", 40, y);
  ctx.fillText("每月账单", 320, y);
  ctx.fillText("差额", 470, y);
  ctx.fillText("核对日", 570, y);
  y += 12;
  ctx.strokeStyle = "rgba(38, 33, 27, 0.25)";
  ctx.beginPath();
  ctx.moveTo(40, y);
  ctx.lineTo(width - 40, y);
  ctx.stroke();
  y += 30;

  for (const line of bill.monthly) {
    ctx.fillStyle = ink;
    ctx.font = font("600", 15);
    ctx.fillText(line.siteName, 40, y);
    if (line.amount === null) {
      ctx.fillStyle = muted;
      ctx.font = font("400", 14);
      ctx.fillText("未核对", 320, y);
    } else {
      ctx.fillStyle = ink;
      ctx.font = font("400", 15);
      ctx.fillText(`${formatMoney(line.amount, line.currency)}${line.cheapest ? " · 最低" : ""}`, 320, y);
      ctx.fillText(line.cheapest || line.gap === null ? "—" : `+${formatMoney(line.gap, line.currency)}`, 470, y);
    }
    ctx.fillStyle = muted;
    ctx.font = font("400", 13);
    ctx.fillText(line.checkedAt, 570, y);
    y += rowH;
  }

  if (totalLines > 0) {
    y += 18;
    ctx.fillStyle = ink;
    ctx.font = font("700", 17);
    ctx.fillText(`${bill.months} 个月合计`, 40, y);
    y += 34;
    for (const line of bill.totals) {
      if (line.amount === null) continue;
      ctx.fillStyle = ink;
      ctx.font = font("400", 15);
      ctx.fillText(line.siteName, 40, y);
      ctx.fillText(formatMoney(line.amount, line.currency), 320, y);
      y += 32;
    }
  }

  ctx.fillStyle = muted;
  ctx.font = font("400", 12);
  ctx.fillText("免费比价在你自己的浏览器里按各站价格页的公开标价算出；金额随各站标价更新。", 40, height - 28);
  return canvas;
}

type Props = { strings: UiStrings };

export function BillDesk({ strings }: Props) {
  const t = strings.bill;
  const [model, setModel] = useState(TOKEN_MODELS[0].id);
  const [inTokens, setInTokens] = useState("");
  const [outTokens, setOutTokens] = useState("");
  const [months, setMonths] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const inNum = Number(inTokens);
  const outNum = Number(outTokens);
  const filled = inTokens.trim().length > 0 && outTokens.trim().length > 0;
  const numeric = Number.isFinite(inNum) && Number.isFinite(outNum) && inNum >= 0 && outNum >= 0;
  const ready = filled && numeric;

  let bill: TokenBill | null = null;
  // 账单随合法输入即时算出（不预置任何示例结果）：数字一填齐，结果区就有了
  // 内容，多月合计区随之进入 success 态；「算这张账单」负责校验与漏填提示。
  if (ready) {
    bill = computeTokenBill(model, inNum / 1_000_000, outNum / 1_000_000, months);
  }

  // 一次确认的运行：点「算这张账单」后经过 working 态收尾，kit 由此记下
  // task_start 与 task_complete，站内 cross_site_bill 在同一时刻发出——
  // 开始与成功一一对应，不多发也不漏发。
  const { working, begin } = useToolRun(() => {
    if (ready) track("cross_site_bill", { tool: "cross-site-token-bill" });
  });

  async function saveImage() {
    if (!bill) return;
    setSaving(true);
    setSaveNote(null);
    try {
      const canvas = drawBillPng(bill, inNum, outNum, t.title);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("no-blob");
      // 下载这一步由本组件自己上报一次 export；站点自己的上报先入 ownReports，
      // 事件包就不会再为同一份文件补发第二条。
      track("export", { tool: "cross-site-token-bill", format: "png" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `token-bill-${bill.modelId}-${bill.months}mo.png`;
      a.dataset.shipsiteExport = "png";
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setSaveNote("图片没有生成出来，请再按一次。");
    } finally {
      setSaving(false);
    }
  }

  function start() {
    if (!filled) {
      setError(inTokens.trim().length === 0 && outTokens.trim().length === 0 ? t.errorBoth : inTokens.trim().length === 0 ? t.errorInput : t.errorOutput);
      const firstId = inTokens.trim().length === 0 ? "bill-in" : "bill-out";
      document.getElementById(firstId)?.focus();
      return;
    }
    if (!numeric) {
      setError(t.errorInvalid);
      return;
    }
    setError(null);
    begin();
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
      data-state={error ? "error" : working ? "working" : bill ? "success" : "idle"}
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
            onChange={(event) => {
              setInTokens(event.target.value);
              setError(null);
            }}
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
            onChange={(event) => {
              setOutTokens(event.target.value);
              setError(null);
            }}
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
            {working ? t.working : ready ? t.start : t.startNotReady}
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="slip__fresh">价格是 {freshDate} 核对的；要看今天的，用今日核价。</p>
                <div className="slip__save">
                  <button type="button" className="btn btn--ghost" onClick={saveImage} disabled={saving}>
                    存为图片
                  </button>
                  {saveNote ? <p className="field__error" role="alert">{saveNote}</p> : null}
                </div>
            {/* 很少用的控件收进一个折叠的「更多选项」组：逐站价格出处、
                和账单对不上的反馈入口。结果区本身只留表格与合计。 */}
            <details className="slip__more">
              <summary>更多选项</summary>
              <p className="slip__more-title">{t.source}</p>
              <ul className="slip__sources">
                {bill.monthly.map((line) => (
                  <li key={line.siteId}>
                    <span>{line.siteName}</span>
                    <time dateTime={line.checkedAt}>{line.checkedAt}</time>
                    <a
                      className="quiet-link"
                      href={line.sourceUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {line.siteName} 价格页
                    </a>
                  </li>
                ))}
              </ul>
              <p className="tool-feedback">
                这张账单和你在站方价格页看到的对得上吗？对不上、或有想补的站，<a href="/contact/">写一封信告诉我们</a>，我们照着改。
              </p>
            </details>
          </div>
        ) : null}
        {bill ? <OfferCard moment="result" offer={ENTRY_OFFER} title="今日核价" bullets={PACK_BULLETS} /> : null}
      </div>

      <div
        className="bill-total"
        data-capability="multi-month-total"
        data-operation="tool-spec"
        data-state={error ? "error" : working ? "working" : bill ? "success" : "idle"}
      >
        <div className="bill-total__head">
          <h3>
            {t.totalsTitle}
            {bill ? <> · {fill(t.monthsUnit, { n: bill.months })}</> : null}
          </h3>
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
