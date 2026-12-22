import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chapterOf, type NavItem, PAGES } from "../navigation";
import { siteConfig } from "../site.config";
import { Markdown } from "./markdown";

export const readPage = (href: string) =>
  readFileSync(
    join(process.cwd(), "content", `${href.replace(/^\/docs\/?/, "") || "index"}.md`),
    "utf8",
  );

export function DocShell({
  title,
  lead,
  chapter,
  children,
}: {
  title: string;
  lead?: string;
  chapter?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="doc">
      <header>
        {chapter && <p>{chapter}</p>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </header>
      {children}
    </article>
  );
}

/** Renders the Markdown file for a page in `navigation.ts`. */
export function DocPage({ page }: { page: NavItem }) {
  const at = PAGES.indexOf(page);
  const [previous, next] = [PAGES[at - 1], PAGES[at + 1]];
  const file = `docs/content/${page.href.replace(/^\/docs\/?/, "") || "index"}.md`;
  return (
    <DocShell title={page.title} lead={page.description} chapter={chapterOf(page.href).title}>
      <Markdown source={readPage(page.href)} />
      <footer className="doc-footer">
        <nav aria-label="Next and previous pages">
          {previous && (
            <a href={previous.href} rel="prev">
              <small>Previous</small>
              {previous.title}
            </a>
          )}
          {next && (
            <a href={next.href} rel="next">
              <small>Next</small>
              {next.title}
            </a>
          )}
        </nav>
        <a href={`${siteConfig.githubUrl}/blob/main/${file}`}>Suggest a change to this page</a>
      </footer>
    </DocShell>
  );
}
