import { siteConfig } from "../site.config";
import { DocsSearch } from "./docs-search";
import { MobileNav } from "./mobile-nav";
import { ChapterTabs } from "./nav-list";
import { PackageVersion } from "./package-version";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="top">
      <div className="brand">
        <a href="/" className="logo">
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <span>
            swift·rust <span>docs</span>
          </span>
        </a>
        <PackageVersion />
      </div>
      <ChapterTabs />
      <div className="top-end">
        <DocsSearch />
        <a className="top-link" href="https://ui.multivrs.space">
          UI components
        </a>
        <a className="top-link" href={siteConfig.githubUrl}>
          GitHub
        </a>
        <ThemeToggle />
        <MobileNav />
      </div>
    </header>
  );
}
