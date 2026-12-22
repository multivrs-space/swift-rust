import type { ReactNode } from "react";
import { NavLink } from "@/components/nav-link";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page grid gap-10 md:grid-cols-[10rem_1fr]">
      <nav aria-label="Dashboard" className="flex gap-5 text-sm md:flex-col md:gap-3">
        <NavLink href="/dashboard" exact>
          Overview
        </NavLink>
        <NavLink href="/dashboard/posts">Posts</NavLink>
      </nav>
      <div>{children}</div>
    </div>
  );
}
