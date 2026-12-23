import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Script } from "swift-rust";

const PACKAGE = "@swift-rust/ui";
const LATEST = `https://registry.npmjs.org/${PACKAGE}/latest`;
const CHANGELOG = "https://github.com/multivrs-space/swift-rust/blob/main/packages/ui/CHANGELOG.md";

function sourceVersion(): string | null {
  try {
    const manifest = join(process.cwd(), "../../packages/ui/package.json");
    return (JSON.parse(readFileSync(manifest, "utf8")) as { version: string }).version;
  } catch {
    return null;
  }
}

async function publishedVersion(): Promise<string | null> {
  try {
    const response = await fetch(LATEST, { signal: AbortSignal.timeout(2000) });
    if (response.ok) return ((await response.json()) as { version: string }).version;
  } catch {}
  return sourceVersion();
}

const VERSION = await publishedVersion();

const KEEP_CURRENT = `(function () {
  var latest;
  function show() {
    var badge = document.querySelector("[data-package-version]");
    if (badge && latest) badge.textContent = "v" + latest;
  }
  addEventListener("sr:navigate-end", show);
  fetch("${LATEST}")
    .then(function (response) { return response.ok ? response.json() : {}; })
    .then(function (data) { latest = data.version; show(); })
    .catch(function () {});
})();`;

/** The version on npm when the site was built, then the one on npm now. */
export function PackageVersion() {
  if (!VERSION) return null;
  return (
    <>
      <a
        href={CHANGELOG}
        target="_blank"
        rel="noreferrer"
        title={`What changed in ${PACKAGE}`}
        className="-ml-3 inline-flex h-6 shrink-0 items-center rounded-full bg-surface px-2 font-mono text-xs text-fg-muted transition-colors hover:text-fg"
      >
        <span className="sr-only">{PACKAGE} </span>
        <span data-package-version suppressHydrationWarning>
          v{VERSION}
        </span>
      </a>
      <Script id="package-version" strategy="afterInteractive">
        {KEEP_CURRENT}
      </Script>
    </>
  );
}
