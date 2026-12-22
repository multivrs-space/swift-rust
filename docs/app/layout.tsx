import "./globals.css";
import type { ReactNode } from "react";
import { Geist, GeistMono, PlusJakartaSans } from "swift-rust/font/google";
import { Analytics } from "./components/analytics";
import { CodeCopyButtons } from "./components/code-copy-buttons";
import { Header } from "./components/header";

const jakarta = PlusJakartaSans({ subsets: ["latin"], display: "swap", variable: true });
const geist = Geist({ subsets: ["latin"], display: "swap", variable: true });
const geistMono = GeistMono({ subsets: ["latin"], display: "swap", variable: true });

export const metadata = {
  title: {
    template: "%s · Swift Rust",
    default: "Swift Rust documentation",
  },
  description:
    "How to build, style and deploy apps with Swift Rust, a React framework that runs on Bun.",
};

const RESTORE_THEME =
  'try{const t=localStorage.getItem("theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch{}';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${geist.variable} ${geistMono.variable} ${geist.className}`}
    >
      <body>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: runs before paint so the saved theme does not flash */}
        <script dangerouslySetInnerHTML={{ __html: RESTORE_THEME }} />
        <CodeCopyButtons />
        <Header />
        <main>{children}</main>
        <Analytics />
      </body>
    </html>
  );
}
