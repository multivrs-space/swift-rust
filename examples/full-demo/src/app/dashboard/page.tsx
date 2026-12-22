"use bun";

import { listPosts, wordCount } from "@/lib/posts";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const posts = listPosts();
  const words = posts.map((post) => ({ post, count: wordCount(post) }));
  const longest = Math.max(1, ...words.map(({ count }) => count));
  const totals = [
    { label: "Posts", value: posts.length },
    { label: "Words", value: words.reduce((sum, { count }) => sum + count, 0) },
    { label: "Tags", value: new Set(posts.map((post) => post.tag)).size },
  ];

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
      <dl className="mt-8 grid grid-cols-3 border-y">
        {totals.map(({ label, value }) => (
          <div key={label} className="py-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 text-lg font-semibold">Words per post</h2>
      <ul className="mt-4 space-y-4">
        {words.map(({ post, count }) => (
          <li key={post.slug}>
            <div className="flex justify-between gap-4 text-sm">
              <span>{post.title}</span>
              <span className="text-muted-foreground tabular-nums">{count}</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${(count / longest) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
