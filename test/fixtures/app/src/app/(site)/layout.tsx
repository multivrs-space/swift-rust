import type { ReactNode } from "react";

export default function SiteGroupLayout({ children }: { children: ReactNode }) {
  return <div data-group-layout="site">{children}</div>;
}
