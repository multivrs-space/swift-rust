Only one folder has rules: `app`. Everything else is a habit that keeps a project easy to find your way around.

```tree
my-app/
  src/
    app/ # Pages. Folder names here become addresses.
      layout.tsx # Wraps every page
      page.tsx # The home page, at `/`
      globals.css # Styles for the whole site
      about/
        page.tsx # Answers at `/about`
      api/
        todos/
          route.ts # Answers with data at `/api/todos`
    components/ # Pieces you use on several pages
    lib/ # Everything that isn't a component
  public/ # Files served as they are
  swift-rust.config.json # Settings for the build
  package.json # Your commands and packages
  tsconfig.json # Settings for TypeScript
  .env # Your keys. Never commit it.
```

## Pages go in `app`

A folder inside `app` is a part of the address, and `page.tsx` inside it is what people see there. A folder without a `page.tsx` has no address of its own.

You can keep other files beside a page too. Only [special names](/docs/routing/file-conventions) do anything, so `app/about/team-photo.tsx` is just a component that the About page can import.

```tree
app/
  about/
    page.tsx # `/about`
    team-photo.tsx # Not an address. Used by the page.
  blog/
    page.tsx # `/blog`
    [slug]/
      page.tsx # `/blog/anything`
```

## Shared code goes in `components` and `lib`

Put a component in `components` once a second page needs it. Put plain functions, such as database queries and date formatting, in `lib`.

Both can be imported with `@/`, which means "from the `src` folder". You never have to count dots.

```tsx src/app/about/page.tsx
import { TeamPhoto } from "@/components/team-photo";
import { listPeople } from "@/lib/people";
```

## Files go in `public`

Anything in `public` is served as it is, from the top of your site. `public/logo.svg` answers at `/logo.svg`, so leave the word `public` out of the address.

> [!WARNING]
> Everyone can open everything in `public`. Keep private files somewhere else.

## With and without `src`

The starter keeps your code in `src`. If you chose `--no-src-dir`, the same folders are at the top of the project instead. These docs write `app/page.tsx` for both.

## Folders you will see appear

| Folder | What it is |
|---|---|
| `node_modules` | Installed packages. Made by `bun install`. |
| `dist` | Your finished build. Made by `bun run build`. |
| `.swift-rust` | Working files. Safe to delete. |

None of them belong in Git. The starter's `.gitignore` already leaves them out.
