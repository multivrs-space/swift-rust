import { notFound } from "swift-rust/router";
import { DocPage, DocShell } from "@/app/components/doc-page";
import { Markdown } from "@/app/components/markdown";
import { listErrorCodes, readErrorDoc } from "@/app/error-docs";
import { PAGES, pageAt } from "@/app/navigation";

type Props = { params: { slug: string[] | string } };

const slugFrom = ({ params }: Props) => [params.slug].flat().join("/");

export function generateStaticParams() {
  const pages = PAGES.filter((page) => page.href !== "/docs").map((page) => page.href.slice(6));
  return [...pages, ...listErrorCodes()].map((slug) => ({ slug: slug.split("/") }));
}

export function generateMetadata(props: Props) {
  const slug = slugFrom(props);
  const page = pageAt(`/docs/${slug}`);
  if (page) return { title: page.title, description: page.description };
  const error = readErrorDoc(slug);
  return { title: error ? `${error.code}: ${error.title}` : "Not found" };
}

export default function Page(props: Props) {
  const slug = slugFrom(props);
  const page = pageAt(`/docs/${slug}`);
  if (page) return <DocPage page={page} />;
  const error = readErrorDoc(slug);
  if (!error) notFound();
  return (
    <DocShell title={error.title} chapter={error.code}>
      <Markdown source={error.body} />
    </DocShell>
  );
}
