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
        { label: "逐项核价明细：中转站价格与状态", href: "/station-prices/" },
        { label: "相关页：逐项对比与结论", href: "/compare/" },
        { label: "退款与取消说明", href: "/refunds/" },
      ]}
    />
  );
}
