import { notFound, redirect } from "swift-rust/router";

type Props = { params: Promise<{ slug: string }> };

export default async function MissingPage({ params }: Props) {
  const { slug } = await params;
  if (slug === "moved") redirect("/missing/ok");
  if (slug !== "ok") notFound();
  return <p data-missing-ok>{slug}</p>;
}
