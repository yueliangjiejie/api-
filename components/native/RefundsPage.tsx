import refunds from "../../content/refunds.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

export function RefundsPage() {
  return (
    <DocumentPage
      content={refunds as unknown as DocContent}
      related={[
        { label: "相关页：中转站对比——已核价的单价、状态与核对日期并排", href: "/compare/" },
        { label: "相关页：跑路名单——2024–2026 公开记录的关停与失联事件汇总", href: "/shutdowns/" },
      ]}
    />
  );
}
