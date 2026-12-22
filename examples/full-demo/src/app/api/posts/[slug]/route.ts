import type { RouteHandler } from "swift-rust/router";
import { findPost } from "@/lib/posts";

export const GET: RouteHandler<{ slug: string }> = ({ params }) => {
  const post = findPost(params.slug);
  return post
    ? Response.json(post)
    : Response.json({ error: "No post has that slug." }, { status: 404 });
};
