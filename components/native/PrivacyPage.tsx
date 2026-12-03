import privacy from "../../content/privacy.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

export function PrivacyPage() {
  return <DocumentPage content={privacy as unknown as DocContent} />;
}
