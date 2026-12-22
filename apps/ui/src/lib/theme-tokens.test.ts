import { expect, test } from "bun:test";
import { globalsCss } from "../../../../packages/create-swift-rust/src/templates";
import { THEME_COLOURS, THEME_TOKENS } from "./theme-tokens";

function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

test("the documented colours are the ones a new project gets", () => {
  const css = globalsCss({ tailwind: true, ui: "swift-rust-ui" } as Parameters<
    typeof globalsCss
  >[0]);
  for (const { name, light, dark } of THEME_TOKENS) {
    expect(css).toContain(`--${name}: light-dark(${light}, ${dark});`);
    expect(css).toContain(`--color-${name}: var(--${name});`);
  }
});

test("text is readable on every colour we suggest", () => {
  const sets = [
    THEME_TOKENS.map(({ name, light, dark }) => [name, light, dark] as const),
    ...THEME_COLOURS.map((colour) => colour.tokens),
  ];
  for (const set of sets) {
    const find = (name: string) => set.find((token) => token[0] === name);
    for (const [name, light, dark] of set) {
      const text = find(name === "background" ? "foreground" : `${name}-foreground`);
      if (!text) continue;
      expect(contrast(light, text[1])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(dark, text[2])).toBeGreaterThanOrEqual(4.5);
    }
  }
});
