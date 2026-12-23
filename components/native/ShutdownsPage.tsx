import shutdowns from "../../content/shutdowns.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /shutdowns/: the public record of shutdowns and disappearances among free
// API proxy stations, the same document family as /compare/ (DocumentPage),
// over content/shutdowns.json.
export function ShutdownsPage() {
  return (
    <DocumentPage
      content={shutdowns as unknown as DocContent}
      updated="2026-12-23"
      related={[
        { label: "相关页：中转站对比——已核价的单价、状态与核对日期并排", href: "/compare/" },
        { label: "相关页：中转站价格与状态——逐家实测的单价与核对日期", href: "/station-prices/" },
        { label: "相关页：退款说明——已充值后的申请路径", href: "/refunds/" },
      ]}
    />
  );
}
