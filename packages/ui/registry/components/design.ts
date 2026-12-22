/** Every built-in design. Each is a class in designs.css, such as "design-glass". */
export const DESIGNS = [
  "flat",
  "soft",
  "3d",
  "glass",
  "neo",
  "brutal",
  "gradient",
  "clay",
  "glow",
  "retro",
  "terminal",
  "sketch",
] as const;

export type Design = (typeof DESIGNS)[number];

/** The class for a design. Leave the design out to follow the element around it. */
export function designClass(design?: Design): string | undefined {
  return design && `design-${design}`;
}
