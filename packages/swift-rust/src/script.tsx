import type { ScriptHTMLAttributes } from "react";

export type ScriptStrategy = "beforeInteractive" | "afterInteractive" | "lazyOnload" | "worker";

export interface ScriptProps
  extends Omit<ScriptHTMLAttributes<HTMLScriptElement>, "dangerouslySetInnerHTML"> {
  strategy?: ScriptStrategy;
  id?: string;
  onLoad?: () => void;
  onReady?: () => void;
  onError?: () => void;
  children?: string;
  dangerouslySetInnerHTML?: { __html: string };
}

type ScriptAttributes = Record<string, unknown>;

// Adds the tag once the page and everything on it has loaded.
function lazyLoader(attributes: ScriptAttributes, code: string | undefined): string {
  const data = JSON.stringify([attributes, code ?? ""]).replace(/</g, "\\u003c");
  return `(function(d){function l(){var s=document.createElement("script"),k;for(k in d[0])s.setAttribute(k,d[0][k]===true?"":d[0][k]);if(d[1])s.text=d[1];document.body.appendChild(s)}if(document.readyState==="complete")l();else addEventListener("load",l,{once:true})})(${data})`;
}

const ATTRIBUTE_NAMES: Record<string, string> = {
  className: "class",
  crossOrigin: "crossorigin",
  noModule: "nomodule",
  referrerPolicy: "referrerpolicy",
  fetchPriority: "fetchpriority",
};

/**
 * Adds a script to the page. `strategy` decides when it runs:
 * `beforeInteractive` at its place in the page, `afterInteractive` (the
 * default) once the page has been read, `lazyOnload` once everything on the
 * page has loaded. Code written in the tag runs in place, unless it is lazy.
 */
export function Script({
  strategy = "afterInteractive",
  id,
  children,
  dangerouslySetInnerHTML,
  onLoad,
  onReady: _onReady,
  onError,
  ...rest
}: ScriptProps) {
  const code =
    dangerouslySetInnerHTML?.__html ?? (typeof children === "string" ? children : undefined);
  const tag = { ...(id ? { id } : {}), "data-strategy": strategy };

  if (strategy === "lazyOnload") {
    const attributes: ScriptAttributes = { ...(id ? { id } : {}) };
    for (const [name, value] of Object.entries(rest)) {
      if (value == null || value === false || typeof value === "function") continue;
      attributes[ATTRIBUTE_NAMES[name] ?? name] = value;
    }
    return (
      <script
        data-strategy={strategy}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: inline script execution
        dangerouslySetInnerHTML={{ __html: lazyLoader(attributes, code) }}
      />
    );
  }

  const handlers = { ...(onLoad ? { onLoad } : {}), ...(onError ? { onError } : {}) };
  if (code) {
    // biome-ignore lint/security/noDangerouslySetInnerHtml: inline script execution
    return <script {...tag} {...rest} {...handlers} dangerouslySetInnerHTML={{ __html: code }} />;
  }

  const defer = strategy !== "beforeInteractive" && !rest.async ? true : rest.defer;
  return <script {...tag} {...rest} {...handlers} defer={defer} />;
}

export default Script;
