import type { Design } from "@/components/ui/design";

export interface DesignInfo {
  id: Design;
  name: string;
  description: string;
  /** The page colours its set needs, or none to follow the page. */
  theme?: "light" | "dark";
}

export const DESIGN_LIST: DesignInfo[] = [
  { id: "flat", name: "Flat", description: "Plain colour and thin lines" },
  { id: "soft", name: "Soft", description: "Quiet fills, no lines", theme: "light" },
  { id: "3d", name: "3D", description: "Lit from above, sinks when pressed", theme: "light" },
  { id: "glass", name: "Glass", description: "Blurs what is behind it", theme: "dark" },
  { id: "neo", name: "Neumorphic", description: "Raised from the page itself", theme: "light" },
  { id: "brutal", name: "Brutal", description: "Thick lines and hard shadows", theme: "light" },
  { id: "gradient", name: "Gradient", description: "Colour around every edge", theme: "dark" },
  { id: "clay", name: "Clay", description: "Puffy, matte and warm", theme: "light" },
  { id: "glow", name: "Glow", description: "Lit edges for dark pages", theme: "dark" },
  { id: "retro", name: "Retro", description: "A nineties desktop", theme: "light" },
  { id: "terminal", name: "Terminal", description: "Green on black", theme: "dark" },
  { id: "sketch", name: "Sketch", description: "Drawn by hand", theme: "light" },
];

/** The classes that put a design, its set and its page colours on one element. */
export function stageClass(id: Design): string {
  const theme = DESIGN_LIST.find((design) => design.id === id)?.theme;
  return `stage stage-${id} design-${id}${theme ? ` ${theme}` : ""}`;
}
