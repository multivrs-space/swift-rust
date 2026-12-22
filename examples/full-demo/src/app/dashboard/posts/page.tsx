"use bun";

import { Link } from "swift-rust/link";
import { formatDate, listPosts } from "@/lib/posts";

export const metadata = { title: "Posts" };

export default function DashboardPostsPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Posts</h1>
        <Link href="/dashboard/posts/new" className="button">
          New post
        </Link>
      </div>
      <table className="mt-8 w-full text-left text-sm">
        <thead className="border-b text-muted-foreground">
          <tr>
            <th className="py-2 font-normal">Title</th>
            <th className="hidden py-2 font-normal sm:table-cell">Tag</th>
            <th className="py-2 text-right font-normal">Date</th>
          </tr>
        </thead>
        <tbody>
          {listPosts().map((post) => (
            <tr key={post.slug} className="border-b">
              <td className="py-3 pr-4 font-medium">
                <Link href={`/blog/${post.slug}`} className="hover:text-accent">
                  {post.title}
                </Link>
              </td>
              <td className="hidden py-3 pr-4 sm:table-cell">{post.tag}</td>
              <td className="py-3 text-right whitespace-nowrap">{formatDate(post.date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
