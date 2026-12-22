import type { RouteRequest } from "swift-rust/router";

export const assign = (ctx: RouteRequest) => String(ctx.searchParams.v ?? "");

export const variants = {
  a: () => import("./variants/a"),
  b: () => import("./variants/b"),
};
