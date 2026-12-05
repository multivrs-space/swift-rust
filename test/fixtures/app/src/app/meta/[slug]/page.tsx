type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props) {
  const { slug } = await params;
  const { ref } = await searchParams;
  return {
    title: `Post ${slug}`,
    description: ref ? `ref ${ref}` : undefined,
    alternates: { canonical: `/meta/${slug}` },
    openGraph: { type: "article", publishedTime: "2026-01-01T00:00:00Z", images: ["/a.png"] },
  };
}

export default async function MetaPost({ params, searchParams }: Props) {
  const { slug } = await params;
  const { ref } = await searchParams;
  return (
    <>
      <p data-meta-post>{slug}</p>
      <p data-meta-ref>{ref ?? "none"}</p>
    </>
  );
}
