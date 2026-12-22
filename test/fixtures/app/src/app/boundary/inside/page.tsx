"use bun";
import { ThemeProvider } from "@/components/theme";

async function Broken(): Promise<never> {
  await Promise.resolve();
  throw new Error("secret internal detail");
}

export default function InsidePage() {
  return (
    <ThemeProvider initial="light">
      <Broken />
    </ThemeProvider>
  );
}
