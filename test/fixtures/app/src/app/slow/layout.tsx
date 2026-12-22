import type { ReactNode } from "react";

export default function SlowLayout({ children }: { children: ReactNode }) {
  return <section data-slow-layout>{children}</section>;
}
