import type { ReactNode } from "react";

export const metadata = {
  metadataBase: new URL("https://example.com"),
  title: { template: "%s | Meta", default: "Meta" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport = { themeColor: "#fafaf6", colorScheme: "light" };

export default function MetaLayout({ children }: { children: ReactNode }) {
  return <section data-meta-layout>{children}</section>;
}
