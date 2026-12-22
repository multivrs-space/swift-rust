import { DocPage } from "../components/doc-page";
import { pageAt } from "../navigation";

const page = pageAt("/docs");

export const metadata = { title: page?.title, description: page?.description };

export default function IntroductionPage() {
  return page && <DocPage page={page} />;
}
