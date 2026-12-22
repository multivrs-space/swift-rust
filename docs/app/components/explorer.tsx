"use client";

import { type ReactNode, useState } from "react";
import { Code } from "./highlight";

interface File {
  path: string;
  depth: number;
  what: string;
  explain: string;
  code: string;
  address: string;
  result: ReactNode;
}

const Shop = ({ children }: { children: ReactNode }) => (
  <>
    <p className="demo-bar">
      <b>Tide Books</b> <span>Books</span> <span>Contact</span>
    </p>
    {children}
  </>
);

const FILES: File[] = [
  {
    path: "layout.tsx",
    depth: 1,
    what: "Wraps every page",
    explain:
      "The bar at the top is written once, here. Each page appears where you put children, so it never has to be repeated.",
    code: `export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>Tide Books …</nav>
        {children}
      </body>
    </html>
  );
}`,
    address: "/",
    result: (
      <>
        <p className="demo-bar is-lit">
          <b>Tide Books</b> <span>Books</span> <span>Contact</span>
        </p>
        <p className="demo-slot">Your page goes here</p>
      </>
    ),
  },
  {
    path: "page.tsx",
    depth: 1,
    what: "The home page",
    explain:
      "A page is a function that returns what people see. This one sits directly in app, so it answers at /.",
    code: `export default function Home() {
  return (
    <main>
      <h1>Books by the sea</h1>
      <p>Open every day until six.</p>
    </main>
  );
}`,
    address: "/",
    result: (
      <Shop>
        <h4>Books by the sea</h4>
        <p>Open every day until six.</p>
      </Shop>
    ),
  },
  {
    path: "books/loader.ts",
    depth: 1,
    what: "Gets the data",
    explain:
      "This runs on the server before the page. It can use your database and your secret keys, because none of it is sent to the browser.",
    code: `import { findBooks } from "@/lib/books";

export default async function loader(ctx) {
  return findBooks(ctx.searchParams.q);
}`,
    address: "/books?q=sea",
    result: (
      <pre className="demo-data">{`[
  { title: "The Sea Wall", price: 12 },
  { title: "Slack Water",  price: 9 }
]`}</pre>
    ),
  },
  {
    path: "books/page.tsx",
    depth: 1,
    what: "Shows the data",
    explain:
      "The folder is called books, so the address is /books. The page reads what the loader returned and turns it into a list.",
    code: `import { useLoaderData } from "swift-rust/router";

export default function Books() {
  const books = useLoaderData();
  return (
    <ul>
      {books.map((book) => (
        <li key={book.title}>
          {book.title} <b>£{book.price}</b>
        </li>
      ))}
    </ul>
  );
}`,
    address: "/books?q=sea",
    result: (
      <Shop>
        <ul>
          <li>
            The Sea Wall <b>£12</b>
          </li>
          <li>
            Slack Water <b>£9</b>
          </li>
        </ul>
      </Shop>
    ),
  },
  {
    path: "contact/action.ts",
    depth: 1,
    what: "Handles the form",
    explain:
      "When someone sends the form on /contact, this runs. Whatever it returns is given back to the page. There is no API to write.",
    code: `import { saveMessage } from "@/lib/messages";

export default async function action(ctx) {
  const form = await ctx.formData();
  await saveMessage(form.get("message"));
  return { sent: true };
}`,
    address: "/contact",
    result: (
      <Shop>
        <h4>Thank you</h4>
        <p>We read every message and reply within a day.</p>
      </Shop>
    ),
  },
];

/** A small app whose files can be opened to see what each one does. */
export function Explorer() {
  const [open, setOpen] = useState(1);
  const file = FILES[open] as File;
  return (
    <div className="explorer">
      <div className="explorer-files">
        <p>app/</p>
        {FILES.map((entry, index) => (
          <button
            key={entry.path}
            type="button"
            aria-pressed={index === open}
            onClick={() => setOpen(index)}
          >
            <code>{entry.path}</code>
            <span>{entry.what}</span>
          </button>
        ))}
      </div>
      <div className="explorer-code">
        <Code code={file.code} lang="tsx" file={`app/${file.path}`} />
      </div>
      <div className="explorer-result" aria-live="polite">
        <figure className="browser">
          <figcaption>
            <span aria-hidden />
            {file.path.includes("loader")
              ? "What the page receives"
              : `tidebooks.com${file.address}`}
          </figcaption>
          <div>{file.result}</div>
        </figure>
        <p>{file.explain}</p>
      </div>
    </div>
  );
}
