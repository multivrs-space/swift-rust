import type { ActionContext } from "swift-rust/router";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  ctx.cookies.set("plan", String(form.get("plan")), { httpOnly: true, maxAge: 60 });
  if (form.get("plan") === "json") return new Response("made by action", { status: 202 });
  return { plan: String(form.get("plan")) };
}
