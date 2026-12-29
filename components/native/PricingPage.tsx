import pricing from "../../content/pricing.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

// /pricing/: what each tier is for, over content/pricing.json. The new plan
// sells no checkout from this page — publicSalesAllowed=false, so no price
// figures, no billing toggle and no buy buttons render anywhere; the two
// tiers are described by who they serve and the shared verification rules,
// and the hero's ctas (from the content file) point at the free calculator
// and the contact form. The document sheet renders the sections in content
// order and stamps nothing the content does not state.
export function PricingPage() {
  return (
    <DocumentPage
      content={pricing as unknown as DocContent}
      related={[
        { label: "平台价格快照：每家的核对日期与来源", href: "/station-prices/" },
        { label: "相关页：聚合平台对比——哪家好，看价格快照", href: "/compare/" },
        { label: "退款与取消说明", href: "/refunds/" },
      ]}
    />
  );
}
