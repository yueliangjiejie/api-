import compare from "../../content/compare.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /compare/: the side-by-side sheet for already-priced stations, the same
// document family as /refunds/ (DocumentPage), over content/compare.json.
export function ComparePage() {
  return (
    <DocumentPage
      content={compare as unknown as DocContent}
      updated="2026-12-13"
      related={[
        { label: "相关页：跑路名单——2024–2026 公开记录的关停与失联事件汇总", href: "/shutdowns/" },
        { label: "逐项核价明细：中转站价格与状态", href: "/station-prices/" },
        { label: "退款说明", href: "/refunds/" },
      ]}
    />
  );
}
