import { Link } from "swift-rust/link";
import { formatDate, listPosts } from "@/lib/posts";
import { site } from "@/lib/site";

const PARTS = [
  { href: "/blog", name: "Blog", shows: "Dynamic routes and a live filter", file: "app/blog" },
  { href: "/gallery", name: "Gallery", shows: "Images with real previews", file: "app/gallery" },
  { href: "/dashboard", name: "Dashboard", shows: "A nested layout", file: "app/dashboard" },
  {
    href: "/dashboard/posts/new",
    name: "New post",
    shows: "A form handled on the server",
    file: "app/dashboard/posts/new",
  },
  { href: "/api/posts", name: "Posts API", shows: "JSON over GET and POST", file: "app/api/posts" },
];

export default function HomePage() {
  const [latest] = listPosts();
  return (
    <div className="page">
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        {site.description}
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Open each part, then open its folder in <code className="font-mono text-base">src</code> to
        see how it works. Keep what you need and delete the rest.
      </p>

      <ul className="mt-12 border-t">
        {PARTS.map((part) => (
          <li key={part.href}>
            <a
              href={part.href}
              className="grid gap-x-6 border-b py-4 hover:bg-surface sm:grid-cols-[9rem_1fr_auto]"
            >
              <span className="font-medium">{part.name}</span>
              <span className="text-muted-foreground">{part.shows}</span>
              <code className="font-mono text-sm text-muted-foreground">src/{part.file}</code>
            </a>
          </li>
        ))}
      </ul>

      {latest && (
        <section className="mt-16 rounded-xl bg-surface p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">
            <Link href={`/blog/${latest.slug}`} className="hover:text-accent">
              {latest.title}
            </Link>
          </h2>
          <p className="mt-2 max-w-xl text-muted-foreground">{latest.summary}</p>
          <time dateTime={latest.date} className="mt-4 block text-sm text-muted-foreground">
            {formatDate(latest.date)}
          </time>
        </section>
      )}
    </div>
  );
}
