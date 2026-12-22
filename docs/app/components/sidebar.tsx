import { NavList } from "./nav-list";

export function Sidebar() {
  return (
    <aside className="side" data-sr-scroll-preserve="framework-docs-sidebar">
      <nav aria-label="Pages in this chapter">
        <NavList />
      </nav>
    </aside>
  );
}
