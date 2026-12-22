"use client";
import { useMemo, useState } from "react";
import * as googleFonts from "swift-rust/font/google";
import { Code } from "../components/highlight";

type FontFactory = (opts?: { variable?: boolean }) => {
  className: string;
  style: React.CSSProperties;
  variable?: string;
};

type GoogleEntry = { family: string; name: string; factory: FontFactory };

const FACTORIES = googleFonts as unknown as Record<string, FontFactory | undefined>;

const GOOGLE_ENTRIES = googleFonts.ALL_GOOGLE_FONTS.flatMap((family): GoogleEntry[] => {
  const name = family.replace(/\s/g, "_").replace(/^(?=\d)/, "_");
  const factory = FACTORIES[name];
  return factory ? [{ family, name, factory }] : [];
});

const HEADLINE = "Beautiful typography";
const GOOGLE_PAGE_SIZE = 24;

export default function FontsPage() {
  const [query, setQuery] = useState("");
  const [visibleGoogleCount, setVisibleGoogleCount] = useState(GOOGLE_PAGE_SIZE);

  const filteredGoogle = useMemo(() => {
    const q = query.trim().toLowerCase().replaceAll("_", " ");
    if (!q) return GOOGLE_ENTRIES;
    return GOOGLE_ENTRIES.filter((e) => e.family.toLowerCase().includes(q));
  }, [query]);

  const visibleGoogle = filteredGoogle.slice(0, visibleGoogleCount);

  return (
    <div className="tool">
      <header>
        <h1>Font browser</h1>
        <p>Search every Google font, then copy its name into your project.</p>
      </header>

      <input
        className="font-search-input"
        type="search"
        placeholder={`Search ${GOOGLE_ENTRIES.length.toLocaleString()} Google fonts…`}
        value={query}
        onChange={(e) => {
          setQuery((e.target as HTMLInputElement).value);
          setVisibleGoogleCount(GOOGLE_PAGE_SIZE);
        }}
      />

      <div>
        {filteredGoogle.length === 0 ? (
          <p style={{ color: "var(--fg-muted)" }}>No fonts match "{query}".</p>
        ) : (
          <p style={{ fontSize: "0.875rem", color: "var(--fg-subtle)", marginBottom: "1rem" }}>
            Showing {visibleGoogle.length} of {filteredGoogle.length.toLocaleString()} matching
            fonts
          </p>
        )}
        <div className="font-preview-grid">
          {visibleGoogle.map((entry) => {
            const font = entry.factory();
            return (
              <div key={entry.name} className="font-preview-item" style={font.style}>
                <div className="font-preview-name">{entry.family}</div>
                <div className="font-preview-sample" style={font.style}>
                  {HEADLINE}
                </div>
                <div className="font-preview-weight">
                  <code style={{ fontSize: "0.75rem" }}>{entry.name}</code>
                </div>
              </div>
            );
          })}
        </div>
        {visibleGoogle.length < filteredGoogle.length && (
          <button
            type="button"
            className="more"
            style={{ marginTop: "1.5rem" }}
            onClick={() => setVisibleGoogleCount((count) => count + GOOGLE_PAGE_SIZE)}
          >
            Show {Math.min(GOOGLE_PAGE_SIZE, filteredGoogle.length - visibleGoogle.length)} more
          </button>
        )}
      </div>

      <h2>Use one</h2>
      <Code
        lang="tsx"
        file="app/layout.tsx"
        code={`import { Inter } from "swift-rust/font/google";

const inter = Inter({ subsets: ["latin"], variable: true });

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}`}
      />
      <p>
        <a href="/docs/getting-started/fonts">How fonts work</a>
      </p>
    </div>
  );
}
