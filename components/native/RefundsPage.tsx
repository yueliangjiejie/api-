import refunds from "../../content/refunds.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

export function RefundsPage() {
  return (
    <DocumentPage content={refunds as unknown as DocContent} />
  );
}
