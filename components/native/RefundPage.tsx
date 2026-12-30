import refund from "../../content/refund.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /refund/（备用路由）: same legal sheet as /refunds/ — one-time packs,
// subscription cancellation, pricing reference — over content/refund.json.
// DocumentPage renders the brief's composition (nav → hero → the three prose
// sections → FAQ → footer) in content order; nothing is placed by hand.
export function RefundPage() {
  return (
    <DocumentPage
      content={refund as unknown as DocContent}
      related={[
        { label: "退款与取消说明（主页面，含取消步骤）", href: "/refunds/" },
        { label: "价格页：购买前的各档价格", href: "/pricing/" },
      ]}
    />
  );
}
