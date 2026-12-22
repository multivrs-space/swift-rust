import { pageAt } from "@/app/navigation";
import { DocPage } from "../doc-page";

const page = pageAt("/docs/api-reference/components/image");

export const metadata = { title: page?.title, description: page?.description };

export default function ImagePage() {
  return page && <DocPage page={page} />;
}
