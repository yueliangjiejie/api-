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
        { label: "相关页：中转站对比——已核价的计价方式与价格透明度并排", href: "/compare/" },
        { label: "相关页：逐项核价明细——中转站价格与状态", href: "/station-prices/" },
        { label: "相关页：退款说明——已充值后的申请路径", href: "/refunds/" },
      ]}
    />
  );
}
