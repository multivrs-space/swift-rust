import { Script } from "swift-rust";
import { siteConfig } from "../site.config";

const PACKAGE = "swift-rust";
const LATEST = `https://registry.npmjs.org/${PACKAGE}/latest`;
const CHANGELOG =
  "https://github.com/multivrs-space/swift-rust/blob/main/packages/swift-rust/CHANGELOG.md";

async function publishedVersion(): Promise<string> {
  try {
    const response = await fetch(LATEST, { signal: AbortSignal.timeout(2000) });
    if (response.ok) return ((await response.json()) as { version: string }).version;
  } catch {}
  return siteConfig.version;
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
  return (
    <>
      <a
        href={CHANGELOG}
        target="_blank"
        rel="noreferrer"
        title={`What changed in ${PACKAGE}`}
        className="version"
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
