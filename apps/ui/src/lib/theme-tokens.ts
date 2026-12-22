export interface ThemeToken {
  name: string;
  light: string;
  dark: string;
  /** What it colours. */
  use: string;
  /** Where you see it. */
  where: string;
}

/** The colours `create-swift-rust` puts in a new project. */
export const THEME_TOKENS: ThemeToken[] = [
  {
    name: "background",
    light: "#ffffff",
    dark: "#0d0c0b",
    use: "The page",
    where: "Page, inputs, outline buttons",
  },
  {
    name: "foreground",
    light: "#1b1815",
    dark: "#f2eee9",
    use: "Text on the page",
    where: "Headings, body text",
  },
  {
    name: "card",
    light: "#ffffff",
    dark: "#141312",
    use: "A raised surface",
    where: "Card, Item, Chart",
  },
  {
    name: "card-foreground",
    light: "#1b1815",
    dark: "#f2eee9",
    use: "Text on a card",
    where: "Card, Item, Chart",
  },
  {
    name: "popover",
    light: "#ffffff",
    dark: "#1a1817",
    use: "Anything that floats",
    where: "Popover, Dropdown Menu, Dialog, Combobox",
  },
  {
    name: "popover-foreground",
    light: "#1b1815",
    dark: "#f2eee9",
    use: "Text on what floats",
    where: "Popover, Dropdown Menu, Dialog, Combobox",
  },
  {
    name: "primary",
    light: "#1b1815",
    dark: "#f2eee9",
    use: "The main action",
    where: "Button, Checkbox, Switch, Progress, Slider",
  },
  {
    name: "primary-foreground",
    light: "#ffffff",
    dark: "#0d0c0b",
    use: "Text and ticks on the main action",
    where: "Button, Checkbox, Badge",
  },
  {
    name: "secondary",
    light: "#f0ede9",
    dark: "#262320",
    use: "A quieter action",
    where: "Button, Badge, Avatar",
  },
  {
    name: "secondary-foreground",
    light: "#1b1815",
    dark: "#f2eee9",
    use: "Text on a quieter action",
    where: "Button, Badge, Avatar",
  },
  {
    name: "muted",
    light: "#f4f2ef",
    dark: "#1c1a18",
    use: "A calm background",
    where: "Tabs, Skeleton, Kbd, rows under the pointer",
  },
  {
    name: "muted-foreground",
    light: "#6b645c",
    dark: "#a39b92",
    use: "Text that matters less",
    where: "Descriptions, placeholders, captions",
  },
  {
    name: "destructive",
    light: "#c62a1f",
    dark: "#f4695e",
    use: "Mistakes, and actions that remove things",
    where: "Button, Alert, FieldError",
  },
  {
    name: "destructive-foreground",
    light: "#ffffff",
    dark: "#1b0a08",
    use: "Text on those actions",
    where: "Button, Badge",
  },
  {
    name: "border",
    light: "#e4e0db",
    dark: "#2d2a27",
    use: "Lines between things",
    where: "Card, Table, Separator",
  },
  {
    name: "input",
    light: "#d6d1ca",
    dark: "#3a3632",
    use: "The edge of a control",
    where: "Input, Select, Checkbox, outline buttons",
  },
  {
    name: "ring",
    light: "#e4570f",
    dark: "#ff8a3d",
    use: "Where the keyboard is",
    where: "Every control, when it has focus",
  },
];

export interface ThemeColour {
  name: string;
  tokens: [name: string, light: string, dark: string][];
}

/** Main colours to begin with. White or near-black text is readable on each. */
export const THEME_COLOURS: ThemeColour[] = [
  {
    name: "Harbour",
    tokens: [
      ["primary", "#1d4ed8", "#93b4ff"],
      ["primary-foreground", "#ffffff", "#0b1636"],
      ["ring", "#1d4ed8", "#93b4ff"],
    ],
  },
  {
    name: "Pine",
    tokens: [
      ["primary", "#166046", "#6fd6ab"],
      ["primary-foreground", "#ffffff", "#062318"],
      ["ring", "#166046", "#6fd6ab"],
    ],
  },
  {
    name: "Clay",
    tokens: [
      ["primary", "#b3400f", "#ff9f6b"],
      ["primary-foreground", "#ffffff", "#2b0f02"],
      ["ring", "#b3400f", "#ff9f6b"],
    ],
  },
  {
    name: "Plum",
    tokens: [
      ["primary", "#86286b", "#f0a3d6"],
      ["primary-foreground", "#ffffff", "#2c0a22"],
      ["ring", "#86286b", "#f0a3d6"],
    ],
  },
];

export const variables = (tokens: [string, string, string][]) =>
  tokens.map(([name, light, dark]) => `  --${name}: light-dark(${light}, ${dark});`).join("\n");

/** The whole of `globals.css`, ready to paste. */
export const THEME_CSS = `@import "tailwindcss";
@import "../components/ui/designs.css";

@custom-variant dark {
  &:where(.dark, .dark *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where(:root:not(.light), :root:not(.light) *) {
      @slot;
    }
  }
}

:root {
  color-scheme: light dark;

${variables(THEME_TOKENS.map((token) => [token.name, token.light, token.dark]))}
}

.light {
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}

@theme inline {
${THEME_TOKENS.map(({ name }) => `  --color-${name}: var(--${name});`).join("\n")}
}

@layer base {
  * {
    border-color: var(--border);
  }

  body {
    background: var(--background);
    color: var(--foreground);
  }
}`;
