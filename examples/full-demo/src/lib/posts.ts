export interface Post {
  slug: string;
  title: string;
  summary: string;
  /** ISO date, such as 2026-05-28. */
  date: string;
  tag: string;
  body: string[];
}

const SAMPLE_POSTS: Post[] = [
  {
    slug: "how-this-app-is-put-together",
    title: "How this app is put together",
    summary: "Where the pages, components and data live, and what to delete first.",
    date: "2026-05-28",
    tag: "Start here",
    body: [
      "Every folder in src/app that holds a page.tsx is a route. This post is src/app/blog/[slug]/page.tsx, and the brackets mean the last part of the address is a parameter.",
      "The posts come from src/lib/posts.ts. They are kept in memory so the app runs without a database. Replace the functions in that file with queries and no page has to change.",
      "To start from a clean slate, delete the blog, gallery and dashboard folders and edit src/app/page.tsx.",
    ],
  },
  {
    slug: "publishing-from-the-dashboard",
    title: "Publishing from the dashboard",
    summary: "The new post form saves on the server and works without browser JavaScript.",
    date: "2026-05-20",
    tag: "Forms",
    body: [
      "The form at /dashboard/posts/new is a plain HTML form. When it is posted, action.ts in the same folder runs on the server before the page renders.",
      "If a field is missing, the action returns an error and the page shows it next to what you typed. If everything is there, it saves the post and redirects to the list.",
      "Posts you add stay until the server restarts.",
    ],
  },
  {
    slug: "images-that-hold-their-place",
    title: "Images that hold their place",
    summary: "Width, height and a tiny preview keep the page still while photos load.",
    date: "2026-05-12",
    tag: "Images",
    body: [
      "Each photo in the gallery has its real width and height, so the browser reserves the right space before the file arrives.",
      "Until then it shows a preview: a copy of the photo only 16 pixels wide, stored as text in src/lib/photos.ts.",
    ],
  },
];

const store = globalThis as { demoPosts?: Post[] };
store.demoPosts ??= SAMPLE_POSTS;
const posts = store.demoPosts;

export function listPosts(tag?: string): Post[] {
  return posts
    .filter((post) => !tag || post.tag === tag)
    .toSorted((a, b) => b.date.localeCompare(a.date));
}

export function findPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug);
}

export type NewPost = Pick<Post, "title" | "summary" | "tag"> & { body: string };

export function addPost({ title, summary, tag, body }: NewPost): Post {
  const base =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "post";
  let slug = base;
  for (let n = 2; findPost(slug); n++) slug = `${base}-${n}`;
  const post: Post = {
    slug,
    title,
    summary,
    tag,
    date: new Date().toISOString().slice(0, 10),
    body: body.split(/\n\s*\n/).filter(Boolean),
  };
  posts.push(post);
  return post;
}

export function wordCount(post: Post): number {
  return post.body.join(" ").split(/\s+/).filter(Boolean).length;
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
