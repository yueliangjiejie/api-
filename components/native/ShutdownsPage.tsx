import shutdowns from "../../content/shutdowns.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /shutdowns/: the public record of shutdowns and disappearances among API
// proxy stations, over content/shutdowns.json. The page records only events
// with an openable source; the sheet renders the signal table with its check
// dates and the recording rules exactly as the content states them.
export function ShutdownsPage() {
  return (
    <DocumentPage
      content={shutdowns as unknown as DocContent}
      related={[
        { label: "相关页：聚合平台对比——价格、状态与核对日期并排", href: "/compare/" },
        { label: "相关页：平台价格快照——每家的核对日期与来源", href: "/station-prices/" },
        { label: "相关页：退款与取消说明——已充值后的申请路径", href: "/refunds/" },
      ]}
    />
  );
}
