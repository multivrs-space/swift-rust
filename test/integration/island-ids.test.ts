import { expect, test } from "bun:test";
import { renderPage } from "../../packages/swift-rust/bin/render-core.mjs";
import { createTreeBuilder } from "../../packages/swift-rust/bin/runtime/client-runtime.mjs";
import { parseHtmlFragment } from "../../packages/swift-rust/bin/runtime/html-tree.mjs";
import {
  renderedIslandModules,
  serverIsland,
  serverSegment,
} from "../../packages/swift-rust/bin/runtime/island-ssr.mjs";
// @ts-expect-error the fixture app has no React types
import * as React from "../fixtures/app/node_modules/react";
// @ts-expect-error the fixture app has no React types
import * as edge from "../fixtures/app/node_modules/react-dom/server.edge";

const h = React.createElement;
const ID = /_R_[0-9a-v]*(?:H[0-9a-v]+)?_/g;

function Field({ label }: { label: string }) {
  const id = React.useId();
  return h("p", null, h("label", { htmlFor: id }, label), h("input", { id, name: `${id}-name` }));
}

function Provider({ children }: { children?: unknown }) {
  const id = React.useId();
  return h("section", { "aria-labelledby": id }, h("h2", { id }, "Inside"), children);
}

const field = (label: string) => serverIsland(React, Field, "field.tsx", "Field", { label });
const Page = () =>
  h(
    "main",
    null,
    h("h1", null, "Title"),
    null,
    h("div", null, h("span", null, "first"), field("One")),
    serverIsland(React, Provider, "provider.tsx", "Provider", {
      children: h("div", null, h("em", null, "a"), null, field("Two")),
    }),
    ...["x", "y"].map((key) => h("div", { key }, field(key))),
  );

const render = (tree: unknown) => renderPage({ React, edge, tree, onLate: undefined });

const text = async (element: unknown) =>
  new Response(await edge.renderToReadableStream(element)).text();

test("ids in the server's HTML are the ones the browser works out", async () => {
  const tree = serverSegment(React, "page", h(Page));
  const { html } = await render(tree);
  const sent = html.match(ID) ?? [];
  expect(new Set(sent).size).toBe(5);

  const browser = createTreeBuilder(React, renderedIslandModules())(parseHtmlFragment(html));
  expect((await text(browser.element)).match(ID)).toEqual(sent);
  expect((await text(tree)).match(ID)).not.toEqual(sent);
  for (const [, id] of html.matchAll(/for="([^"]+)"/g)) expect(html).toContain(`id="${id}"`);
});

test("a page without islands keeps its ids", async () => {
  const { html } = await render(h("main", null, h(Field, { label: "a" })));
  expect(html).toBe(await text(h("main", null, h(Field, { label: "a" }))));
});
