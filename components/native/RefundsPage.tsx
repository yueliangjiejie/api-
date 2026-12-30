import refunds from "../../content/refunds.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

export function RefundsPage() {
  return (
    <DocumentPage
      content={refunds as unknown as DocContent}
      related={[
        { label: "相关页：什么是 API 聚合——概念科普与官方直连差别", href: "/what-is-api-aggregator/" },
        { label: "相关页：聚合平台对比——价格、状态与核对日期并排", href: "/compare/" },
        { label: "相关页：聚合平台关停记录——有出处的停服记录", href: "/shutdowns/" },
      ]}
    />
  );
}
