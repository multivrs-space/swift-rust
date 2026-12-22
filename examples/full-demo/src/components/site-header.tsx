import { Link } from "swift-rust/link";
import { NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <img src="/favicon.svg" width={24} height={24} alt="" />
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex flex-1 gap-5 text-sm">
          <NavLink href="/blog">Blog</NavLink>
          <NavLink href="/gallery">Gallery</NavLink>
          <NavLink href="/dashboard">Dashboard</NavLink>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
