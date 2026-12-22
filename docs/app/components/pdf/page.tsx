import { pageAt } from "@/app/navigation";
import { DocPage } from "../doc-page";

const page = pageAt("/docs/api-reference/components/pdf");

export const metadata = { title: page?.title, description: page?.description };

export default function PdfPage() {
  return page && <DocPage page={page} />;
}
