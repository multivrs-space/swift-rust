Pages run on the server, so they can use a database directly. Any package that works in Bun works here. The advice on this page is the same for all of them.

## SQLite, with nothing to install

Bun includes SQLite. Your whole database is one file, which suits development, small sites and anything on a single server.

```ts lib/db.ts
import { Database } from "bun:sqlite";

export const db = new Database(process.env.DATABASE_PATH ?? "app.sqlite", { create: true });
db.run("PRAGMA journal_mode = WAL");
db.run("CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY, title TEXT, slug TEXT UNIQUE)");
```

> [!WARNING]
> Hosts that start a fresh copy of your app for each release, or run several copies, don't keep files. Use Postgres or another database server there.

## Postgres

Bun includes a Postgres client too. It reads `DATABASE_URL` from your environment.

```ts lib/db.ts
import { sql } from "bun";

export interface Book {
  id: number;
  title: string;
}

export async function listBooks(): Promise<Book[]> {
  return sql`SELECT id, title FROM books ORDER BY title`;
}

export async function findBook(slug: string): Promise<Book | undefined> {
  const [book] = await sql`SELECT id, title FROM books WHERE slug = ${slug}`;
  return book;
}
```

```bash .env
DATABASE_URL=postgres://user:password@localhost:5432/shop
```

Values inside `${}` are sent apart from the query. You can use what people type here safely.

## Keep queries in one place

Give each question a function in `lib`, and let pages call the function. When a column changes, you change one file.

```tsx app/books/page.tsx
"use bun";

import { listBooks } from "@/lib/db";

export default async function BooksPage() {
  const books = await listBooks();
  return (
    <ul>
      {books.map((book) => (
        <li key={book.id}>{book.title}</li>
      ))}
    </ul>
  );
}
```

## Connect once

Open the connection at the top of a file, not inside a function. The file is run once, and everything that imports it shares the same connection. Opening one for each request is slow, and databases limit how many you may have.

## Never ask from the browser

A file with `"use client"` must not import your database. Give the browser what it needs in one of these ways:

- Pass data from the page as props.
- Fetch it from an [API route](/docs/guides/api-routes).
- Change it through a [server action](/docs/guides/server-actions).

## With an ORM

Drizzle, Prisma and Kysely all run in Bun. Follow their guide for Bun, create the client in `lib/db.ts`, and use it in the same places.

## Pages made during the build

A page without `"use bun"` runs its queries when you build. The computer that builds your app needs to reach the database, or the build fails.
