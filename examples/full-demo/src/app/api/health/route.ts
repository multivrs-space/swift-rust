import type { RouteHandler } from "swift-rust/router";

export const GET: RouteHandler = () => Response.json({ ok: true });
