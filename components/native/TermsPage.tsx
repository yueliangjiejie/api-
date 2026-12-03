import terms from "../../content/terms.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

export function TermsPage() {
  return <DocumentPage content={terms as unknown as DocContent} />;
}
