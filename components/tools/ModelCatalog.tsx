import {
  MODELS,
  PRICES,
  STATIONS,
  STATION_ORDER,
  formatUnitPrice,
  type Model,
  type PriceRow,
} from "../../lib/price-data";

type Entry = {
  row: PriceRow;
  siteName: string;
  price: string;
  sortKey: number;
  verified: boolean;
  checkedAt: string;
  sourceUrl: string;
  lowest: boolean;
};

function entriesFor(model: Model): Entry[] {
  const rows = PRICES.filter((row) => row.modelId === model.id);
  const list: Entry[] = rows.map((row) => {
    const station = STATIONS[row.siteId];
    const priced =
      row.kind === "tokens" ? row.inPerM + row.outPerM > 0 : row.perUnit > 0;
    const verified = row.verified && priced;
    const price =
      row.kind === "tokens"
        ? `输入 ${formatUnitPrice(row.inPerM, row.currency)}，输出 ${formatUnitPrice(row.outPerM, row.currency)}`
        : `${formatUnitPrice(row.perUnit, row.currency)} / ${row.unit}`;
    const sortKey =
      row.kind === "tokens" ? row.inPerM + row.outPerM * 4 : row.perUnit;
    return {
      row,
      siteName: station?.name ?? row.siteId,
      price,
      sortKey,
      verified,
      checkedAt: row.checkedAt,
      sourceUrl: row.sourceUrl,
      lowest: false,
    };
  });

  list.sort((a, b) => {
    if (a.verified !== b.verified) return a.verified ? -1 : 1;
    if (!a.verified) {
      return STATION_ORDER.indexOf(a.row.siteId) - STATION_ORDER.indexOf(b.row.siteId);
    }
    return a.sortKey - b.sortKey;
  });

  const first = list.find((entry) => entry.verified);
  if (first) first.lowest = true;
  return list;
}

export function ModelCatalog() {
  const cards = MODELS.map((model) => ({ model, entries: entriesFor(model) }));

  return (
    <section className="band band--catalog" id="catalog" aria-labelledby="catalog-title">
      <div className="container">
        <div className="section-head">
          <h2 id="catalog-title">全网单价榜</h2>
          <div className="lead">
            <p>
              同一份口径，把 5 家站、同 5 个模型的价格并在一处：每行点回站方价格页自己核对，
              标「最低」的是已核对里最便宜的一家。
            </p>
          </div>
        </div>
        <div className="catalog-grid">
          {cards.map(({ model, entries }) => (
            <article className="catalog-model" data-catalog-model={model.id} key={model.id}>
              <header className="catalog-model__head">
                <h3>{model.name}</h3>
                <span className="catalog-model__unit">
                  {model.kind === "tokens" ? "每百万 token" : `每${model.unit}`}
                </span>
              </header>
              <ul className="catalog-prices">
                {entries.map((entry) => (
                  <li
                    className="catalog-price"
                    data-verified={entry.verified ? "true" : "false"}
                    key={entry.row.siteId}
                  >
                    <span className="catalog-price__site">{entry.siteName}</span>
                    <span className="catalog-price__value">
                      {entry.verified ? entry.price : "未核对"}
                      {entry.lowest ? (
                        <span className="catalog-price__low">最低</span>
                      ) : null}
                    </span>
                    <span className="catalog-price__src">
                      <a href={entry.sourceUrl} rel="noopener nofollow" target="_blank">
                        价格页
                      </a>
                      <time dateTime={entry.checkedAt}>{entry.checkedAt}</time>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="catalog-note">
          token 按每百万个计；「未核对」是该站这个日期没有可核对的公开数字，所以不给金额，也不拿它估价。
          本站与这些站没有隶属或合作关系。
        </p>
      </div>
    </section>
  );
}
