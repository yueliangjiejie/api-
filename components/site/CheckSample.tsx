import { PRICES, STATIONS, formatMoney, modelById, type TokenRow } from "../../lib/price-data";

// orq_r1ry6gepbj（转化第 6 步「信任」）：付费价值用一条今天就能复核的样例展示。
// 数值、原文行、核对日、出处全部直读 lib/price-data 里的真实行，绝不另编数字；
// 访客点开出处页就能找到同一行，这就是「可复验」。
const SAMPLE_ROW = PRICES.find(
  (row): row is TokenRow =>
    row.kind === "tokens" && row.siteId === "relayswitch" && row.modelId === "gemini-3-8-flash",
);

export function CheckSample() {
  if (!SAMPLE_ROW) return null;
  const row = SAMPLE_ROW;
  return (
    <figure className="check-sample">
      <figcaption>付费核价返回的一条长这样，今天就能复核</figcaption>
      <dl className="check-sample__list">
        <div>
          <dt>站</dt>
          <dd>{STATIONS[row.siteId]?.name ?? row.siteId}</dd>
        </div>
        <div>
          <dt>型号</dt>
          <dd>{modelById(row.modelId)?.name ?? row.modelId}</dd>
        </div>
        <div>
          <dt>单价</dt>
          <dd>
            输入 {formatMoney(row.inPerM, row.currency)} / 1M token · 输出 {formatMoney(row.outPerM, row.currency)} / 1M
            token
          </dd>
        </div>
        <div>
          <dt>原文行</dt>
          <dd>{row.note ? `「${row.note}」` : "—"}</dd>
        </div>
        <div>
          <dt>核对日</dt>
          <dd>
            <time dateTime={row.checkedAt}>{row.checkedAt}</time>
          </dd>
        </div>
        <div>
          <dt>出处</dt>
          <dd>
            <a href={row.sourceUrl} rel="noopener noreferrer" target="_blank">
              {row.sourceUrl}
            </a>
          </dd>
        </div>
      </dl>
      <p className="check-sample__how">
        复核方法：打开出处页，找同一行。每条云端核价都带这五样——站名、型号、单价、原文行、抓取时间；核完一条才计一条额度。
      </p>
    </figure>
  );
}
