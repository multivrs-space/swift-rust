import { type ActionContext, redirect } from "swift-rust/router";
import { addPost } from "@/lib/posts";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const values = {
    title: text("title"),
    summary: text("summary"),
    tag: text("tag") || "Notes",
    body: text("body"),
  };

  if (!values.title) return { error: "Give the post a title.", values };
  if (!values.body) return { error: "Write something in the post.", values };

  addPost(values);
  redirect("/dashboard/posts", 303);
}
