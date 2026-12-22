import { pageAt } from "@/app/navigation";
import { DocPage } from "../doc-page";

const page = pageAt("/docs/api-reference/components/font");

export const metadata = { title: page?.title, description: page?.description };

export default function FontPage() {
  return page && <DocPage page={page} />;
}
