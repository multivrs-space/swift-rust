Swift Rust turns a folder of files into a website. You write each page as a React component. Swift Rust works out its address, runs it on the server, and sends finished HTML to the browser.

```tsx app/hello/page.tsx
export default function HelloPage() {
  return <h1>Hello</h1>;
}
```

```browser /hello
### Hello
```

## What it takes care of

React draws a user interface, but it leaves the rest of a website to you. Swift Rust fills in that part:

- **Addresses.** The folder `app/hello` answers at `/hello`. There is no list of routes to maintain.
- **Data.** Pages run on the server, so they can read a database directly and keep secret keys secret.
- **Forms.** A file beside the page receives whatever people send.
- **Speed.** A page that is the same for everyone is made once, when you build, and then served as a file.
- **Media.** Images keep their space while they load, and fonts come from your own site.
- **Going live.** One command makes a folder that you can host.

## What you need to know first

You should have written a little React before: a component, some props, and a list drawn with `map`. If those words are new, spend an hour with the [React tutorial](https://react.dev/learn) and come back.

You don't need to know Rust, and you don't need to install it. Everything you write is TypeScript or JavaScript.

> [!NOTE]
> If you have used the Next.js App Router, most file names will look familiar. [Move from Next.js](/docs/guides/migrating-from-nextjs) lists what is different.

## How a page reaches someone

It helps to have this picture in mind when you read the rest:

1. Someone opens an address, such as `/books`.
2. If the page was made during the build, its HTML file is sent straight away.
3. If not, the server runs your code. It checks who is asking, gets the data, and draws the page.
4. The browser shows the HTML. Any components you marked with `"use client"` then start responding to clicks.

## Where to go next

- [Install Swift Rust](/docs/getting-started/installation), which takes about a minute.
- [Build your first app](/docs/getting-started/tutorial) to see all the pieces work together.
- [Look something up](/docs/routing/file-conventions) if you already know what you need.
