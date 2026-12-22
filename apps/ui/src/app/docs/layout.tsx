import type { ReactNode } from "react";
import { DocsSidebar } from "@/components/site/docs-sidebar";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full gap-6 px-4 sm:px-6 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-10">
      <aside className="hidden xl:block">
        <DocsSidebar />
      </aside>
      <div className="min-w-0 pb-24 pt-8 sm:pt-10">{children}</div>
    </div>
  );
}
