"use bun";

import { PostList } from "@/components/post-list";
import { listPosts } from "@/lib/posts";

export const metadata = { title: "Blog", description: "Notes on how this app works." };

export default function BlogPage() {
  const posts = listPosts().map(({ slug, title, summary, date, tag }) => ({
    slug,
    title,
    summary,
    date,
    tag,
  }));
  return (
    <div className="page">
      <h1 className="text-4xl font-semibold tracking-tight">Blog</h1>
      <PostList posts={posts} />
    </div>
  );
}
