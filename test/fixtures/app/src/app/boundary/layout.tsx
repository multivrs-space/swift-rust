import type { ReactNode } from "react";

export default function BoundaryLayout({ children }: { children: ReactNode }) {
  return <section data-boundary-layout>{children}</section>;
}
