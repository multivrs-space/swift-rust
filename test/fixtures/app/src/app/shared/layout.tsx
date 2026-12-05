import type { ReactNode } from "react";
import { LayoutCounter, PathLabel } from "@/components/route-state";
import { ThemeProvider } from "@/components/theme";

export default function SharedLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider initial="light">
      <nav data-shared-nav>
        <a href="/shared/one">one</a> <a href="/shared/two">two</a> <a href="/shared/p/a">a</a>{" "}
        <a href="/shared/p/b">b</a> <a href="/shared/client">client</a>
      </nav>
      <LayoutCounter />
      <PathLabel />
      {children}
    </ThemeProvider>
  );
}
