import { DocPage } from "../components/doc-page";
import { pageAt } from "../navigation";

const page = pageAt("/docs/getting-started/installation");

export const metadata = { title: page?.title, description: page?.description };

export default function GettingStartedPage() {
  return page && <DocPage page={page} />;
}
