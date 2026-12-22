import type { ReactNode } from "react";
import "./globals.css";
import { Geist, GeistMono } from "swift-rust/font/google";
import { Analytics } from "@/components/analytics";
import { SiteHeader } from "@/components/site/header";

const geist = Geist({ variable: true, subsets: ["latin"] });
const geistMono = GeistMono({ variable: true, subsets: ["latin"] });

export const metadata = {
  title: {
    template: "%s — swift-rust ui",
    default: "swift-rust ui — open-code components for swift-rust",
  },
  description: "A professional open-code component registry for swift-rust, built for Tailwind v4.",
};

const RESTORE_THEME =
  'try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch{}';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${geist.variable ?? ""} ${geistMono.variable ?? ""} ${geist.className ?? ""}`.trim()}
      style={{
        ["--font-sans" as string]: "'Geist', system-ui, sans-serif",
        ["--font-mono" as string]: "'Geist Mono', ui-monospace, monospace",
        ["--font-display" as string]: "'Geist', system-ui, sans-serif",
      }}
    >
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: runs before paint so the saved theme does not flash */}
        <script dangerouslySetInnerHTML={{ __html: RESTORE_THEME }} />
        <SiteHeader />
        <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        <Analytics />
      </body>
    </html>
  );
}
