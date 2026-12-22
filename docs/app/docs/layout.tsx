import type { ReactNode } from "react";
import { Sidebar } from "../components/sidebar";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <Sidebar />
      {children}
    </div>
  );
}
