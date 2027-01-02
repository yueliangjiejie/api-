import content from "../../content/what-is-api-aggregator.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /what-is-api-aggregator/: the plain-language guide answering "api 聚合网站
// 是什么", linked from the homepage's answer section, over
// content/what-is-api-aggregator.json.
export function WhatIsApiAggregatorPage() {
  return (
    <DocumentPage
      content={content as unknown as DocContent}
      related={[
        { label: "相关页：聚合平台对比——价格、状态与核对日期并排", href: "/compare/" },
        { label: "相关页：聚合平台关停记录——有出处的停服记录", href: "/shutdowns/" },
        { label: "相关页：平台价格快照——每家的核对日期与来源", href: "/station-prices/" },
      ]}
    />
  );
}
