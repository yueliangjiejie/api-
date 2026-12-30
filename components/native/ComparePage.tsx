import compare from "../../content/compare.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /compare/: the side-by-side sheet for already-checked platforms, over
// content/compare.json. The document sheet renders the sections in content
// order (table → verdict cards → methodology → FAQ) and stamps each fact's
// own source link and check date; nothing is placed by hand.
export function ComparePage() {
  return (
    <DocumentPage
      content={compare as unknown as DocContent}
      related={[
        { label: "相关页：什么是 API 聚合——概念科普与官方直连差别", href: "/what-is-api-aggregator/" },
        { label: "相关页：聚合平台关停记录——有出处的停服记录", href: "/shutdowns/" },
        { label: "平台价格快照：每家的核对日期与来源", href: "/station-prices/" },
        { label: "退款与取消说明", href: "/refunds/" },
      ]}
    />
  );
}
