import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createGoogleFonts,
  GOOGLE_FONT_FILES_PREFIX,
} from "../../packages/swift-rust/bin/google-fonts.mjs";

const face = (subset: string, file: string, weight = "100 900") => `/* ${subset} */
@font-face {
  font-family: 'Geist';
  font-weight: ${weight};
  src: url(https://fonts.gstatic.com/s/geist/${file}.woff2) format('woff2');
}`;

let cacheDir: string;
beforeEach(() => {
  cacheDir = mkdtempSync(join(tmpdir(), "sr-fonts-"));
});
afterEach(() => rmSync(cacheDir, { recursive: true, force: true }));

function fakeGoogle(accepts: (axis: string) => string | null) {
  const urls: string[] = [];
  const fetchImpl = async (url: string) => {
    urls.push(url);
    if (url.startsWith("https://fonts.gstatic.com/")) return new Response("font-bytes");
    const css = accepts(/:([^&]+)/.exec(url.slice(8))?.[1] ?? "");
    return css ? new Response(css) : new Response("bad axis", { status: 400 });
  };
  return { urls, fetchImpl: fetchImpl as unknown as typeof fetch };
}

describe("self-hosted Google Fonts", () => {
  test("serves the widest accepted weight range from the app's origin", async () => {
    const google = fakeGoogle((axis) =>
      axis === "wght@200..800" || axis === "wght@400..700"
        ? `${face("latin-ext", "ext")}\n${face("latin", axis === "wght@200..800" ? "wide" : "narrow")}`
        : null,
    );
    const fonts = createGoogleFonts({ cacheDir, fetchImpl: google.fetchImpl });
    const { css, preload } = await fonts.loadFamily("Geist", { subsets: ["latin"] });
    expect(css).not.toContain("gstatic.com");
    expect(css).toContain(GOOGLE_FONT_FILES_PREFIX);
    expect(preload).toHaveLength(1);
    expect(fonts.fileNames()).toHaveLength(2);

    const name = preload[0]?.slice(GOOGLE_FONT_FILES_PREFIX.length) ?? "";
    expect(String(await fonts.readFont(name))).toBe("font-bytes");
    expect(google.urls).toContain("https://fonts.gstatic.com/s/geist/wide.woff2");
  });

  test("requests the weights and styles the app asks for", async () => {
    const google = fakeGoogle((axis) => (axis.includes("ital,wght@") ? face("latin", "a") : null));
    const fonts = createGoogleFonts({ cacheDir, fetchImpl: google.fetchImpl });
    await fonts.loadFamily("Geist", { weight: [700, 400], style: ["normal", "italic"] });
    expect(google.urls[0]).toContain("family=Geist:ital,wght@0,400;0,700;1,400;1,700&display=swap");
  });

  test("reuses the disk cache without the network", async () => {
    const google = fakeGoogle(() => face("latin", "a"));
    await createGoogleFonts({ cacheDir, fetchImpl: google.fetchImpl }).loadFamily("Geist", {});
    const offline = createGoogleFonts({
      cacheDir,
      fetchImpl: (() => Promise.reject(new Error("offline"))) as unknown as typeof fetch,
    });
    expect((await offline.loadFamily("Geist", {})).css).toContain(GOOGLE_FONT_FILES_PREFIX);
  });

  test("reports unknown families and never serves unknown file names", async () => {
    const fonts = createGoogleFonts({ cacheDir, fetchImpl: fakeGoogle(() => null).fetchImpl });
    expect(fonts.loadFamily("Nope", {})).rejects.toThrow('no family named "Nope"');
    expect(await fonts.readFont("../../package.json")).toBeNull();
  });
});
