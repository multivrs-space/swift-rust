"use bun";

import { Link } from "swift-rust/link";
import { notFound } from "swift-rust/router";
import { findPost, formatDate, wordCount } from "@/lib/posts";

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props) {
  const post = findPost(params.slug);
  return { title: post?.title ?? "Post not found", description: post?.summary };
}

export default function PostPage({ params }: Props) {
  const post = findPost(params.slug);
  if (!post) notFound();
  return (
    <article className="page max-w-2xl">
      <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
        All posts
      </Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance">{post.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        <time dateTime={post.date}>{formatDate(post.date)}</time>, {wordCount(post)} words
      </p>
      <div className="mt-8 space-y-5 text-lg leading-relaxed">
        {post.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
