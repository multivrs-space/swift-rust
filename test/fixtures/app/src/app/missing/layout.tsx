import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme";

// The page renders inside a client island, as it does under a client
// provider in a root layout.
export default function MissingLayout({ children }: { children: ReactNode }) {
  return <ThemeProvider initial="light">{children}</ThemeProvider>;
}
