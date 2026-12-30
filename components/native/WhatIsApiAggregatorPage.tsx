import whatIsApiAggregator from "../../content/what-is-api-aggregator.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /what-is-api-aggregator/: the concept guide — what an API aggregator
// (中转平台) is, how it differs from going direct to the model vendors, who
// it suits, and how to verify a platform's prices against the official
// rate card. Same document sheet as /pricing/: sections render in content
// order over content/what-is-api-aggregator.json, each fact's own links and
// dates come from the copy, nothing is placed by hand.
export function WhatIsApiAggregatorPage() {
  return (
    <DocumentPage
      content={whatIsApiAggregator as unknown as DocContent}
      related={[
        { label: "相关页：聚合平台对比——价格、状态与核对日期并排", href: "/compare/" },
        { label: "相关页：退款与取消说明——已充值后的申请路径", href: "/refunds/" },
      ]}
    />
  );
}
