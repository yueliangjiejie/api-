import cookies from "../../content/cookies.json";
import { DocumentPage, type DocContent } from "../site/DocumentPage";

export function CookiesPage() {
  return <DocumentPage content={cookies as unknown as DocContent} />;
}
