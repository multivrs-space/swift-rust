// Makes useId values in server HTML match the ones the browser computes.
//
// React derives a useId value from the component's position in the tree. The
// server renders the app's own tree, but the browser rebuilds a different one
// from the HTML (static markup becomes host elements, islands their
// components; see client-runtime.mjs), so an island's ids come out different
// and labels, aria attributes and ids lose their match after hydration.
//
// When a page has islands and React ids, the server builds the browser's tree
// from its own HTML, renders it again and swaps each id for the one the
// browser will compute. Ids appear in the same order in both renders, so the
// swap pairs them by position; if anything doesn't line up, the HTML is left
// as it was.

import { createTreeBuilder, islandIds } from "./client-runtime.mjs";
import { parseHtmlFragment } from "./html-tree.mjs";
import { ISLAND_COMMENT, renderedIslandModules } from "./island-ssr.mjs";

// React 19.1+ (_R_…_), 19.0 («R…») and 18 (:R…:) server ids.
const REACT_ID = /_R_[0-9a-v]*(?:H[0-9a-v]+)?_|«R[0-9a-v]*(?:H[0-9a-v]+)?»|:R[0-9a-v]*(?:H[0-9a-v]+)?:/g;
const MARKER_COMMENT = /<!--sr:[\s\S]*?-->/g;
const FULL_DOCUMENT = /^\s*(?:<!doctype html>\s*)?<html[\s>]/i;

// The part of the HTML the browser hydrates: the inside of <body>.
function bodyRange(html) {
  if (!FULL_DOCUMENT.test(html)) return [0, html.length];
  const open = /<body(?:\s[^>]*)?>/i.exec(html);
  if (!open) return null;
  const start = open.index + open[0].length;
  const end = html.lastIndexOf("</body>");
  return end >= start ? [start, end] : null;
}

/**
 * Returns `html` with island useId values swapped for the browser's. `R` is the
 * app's React and `render(element)` renders a tree to an HTML string.
 */
export async function syncIslandIds(html, R, render) {
  if (typeof html !== "string" || !html.includes(ISLAND_COMMENT)) return html;
  const range = bodyRange(html);
  if (!range) return html;
  const body = html.slice(range[0], range[1]);
  const serverIds = body.replace(MARKER_COMMENT, "").match(REACT_ID);
  if (!serverIds) return html;
  try {
    const nodes = parseHtmlFragment(body);
    const modules = renderedIslandModules();
    for (const id of islandIds(nodes)) if (!modules.get(id)) return html;
    const { element } = createTreeBuilder(R, modules)(nodes);
    const browserIds = String(await render(element)).match(REACT_ID) || [];
    if (browserIds.length !== serverIds.length) return html;
    const swap = new Map();
    const back = new Map();
    for (let k = 0; k < serverIds.length; k++) {
      const from = serverIds[k];
      const to = browserIds[k];
      if (swap.has(from) ? swap.get(from) !== to : back.has(to) && back.get(to) !== from) return html;
      swap.set(from, to);
      back.set(to, from);
    }
    let changed = false;
    for (const [from, to] of swap) if (from !== to) changed = true;
    if (!changed) return html;
    const synced = body.replace(REACT_ID, (id) => swap.get(id) ?? id);
    return html.slice(0, range[0]) + synced + html.slice(range[1]);
  } catch {
    return html;
  }
}
