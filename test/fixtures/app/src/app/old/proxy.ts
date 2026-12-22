import type { MiddlewareContext } from "swift-rust/router";
import { rewrite } from "swift-rust/router";

export default function proxy(ctx: MiddlewareContext) {
  ctx.cookies.set("seen", "old");
  rewrite("/item/from-old");
}
