import type { LoaderContext } from "swift-rust/router";

export default async function loader(ctx: LoaderContext) {
  const parent = await ctx.parent<{ family: string }>();
  return { name: `Ada ${parent?.family}` };
}
