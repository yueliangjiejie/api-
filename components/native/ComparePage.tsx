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
        { label: "相关页：跑路名单——有出处的风险记录", href: "/shutdowns/" },
        { label: "逐项核价明细：中转站价格与状态", href: "/station-prices/" },
        { label: "退款说明", href: "/refunds/" },
      ]}
    />
  );
}
