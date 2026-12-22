import type { RouteHandler } from "swift-rust/router";
import { addPost, listPosts, type NewPost } from "@/lib/posts";

export const GET: RouteHandler = () => Response.json(listPosts());

export const POST: RouteHandler = ({ body }) => {
  const input = (body ?? {}) as Partial<NewPost>;
  if (typeof input.title !== "string" || typeof input.body !== "string") {
    return Response.json({ error: "title and body are required" }, { status: 400 });
  }
  const post = addPost({
    title: input.title,
    body: input.body,
    summary: String(input.summary ?? ""),
    tag: String(input.tag ?? "Notes"),
  });
  return Response.json(post, { status: 201 });
};
