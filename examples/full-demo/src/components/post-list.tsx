"use client";

import { useState } from "react";
import { formatDate, type Post } from "@/lib/posts";

export function PostList({ posts }: { posts: Omit<Post, "body">[] }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = posts.filter((post) => {
    const text = `${post.title} ${post.summary} ${post.tag}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <>
      <label className="mt-6 block max-w-sm">
        <span className="text-sm text-muted-foreground">Filter posts</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="field mt-1"
        />
      </label>
      <ul className="mt-8 border-t">
        {matches.map((post) => (
          <li key={post.slug} className="border-b py-6">
            <h2 className="text-xl font-semibold tracking-tight">
              <a href={`/blog/${post.slug}`} className="hover:text-accent">
                {post.title}
              </a>
            </h2>
            <p className="mt-1 text-muted-foreground">{post.summary}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.tag}
            </p>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p className="mt-6 text-muted-foreground">No posts match “{query}”.</p>
      )}
    </>
  );
}
