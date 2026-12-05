export const metadata = {
  title: "Child",
  alternates: { canonical: "/meta" },
  openGraph: {
    title: "Child OG",
    url: "/meta",
    siteName: "Example",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "OG", type: "image/png" }],
  },
};

export default function MetaPage() {
  return <p>meta page</p>;
}
