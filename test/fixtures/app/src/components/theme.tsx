"use client";
import { createContext, type ReactNode, useContext, useState } from "react";

const ThemeContext = createContext<{ theme: string; toggle: () => void }>({ theme: "none", toggle: () => {} });

export function ThemeProvider({ initial, children }: { initial: string; children: ReactNode }) {
  const [theme, setTheme] = useState(initial);
  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      <div data-theme-root={theme}>{children}</div>
    </ThemeContext.Provider>
  );
}

export function ThemeLabel() {
  return <span data-theme-label>{useContext(ThemeContext).theme}</span>;
}

export function ThemeToggle() {
  const { toggle } = useContext(ThemeContext);
  return (
    <button type="button" data-theme-toggle onClick={toggle}>
      toggle
    </button>
  );
}
