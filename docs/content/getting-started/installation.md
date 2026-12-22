You need [Bun](https://bun.sh) 1.3 or newer. Bun runs your code and installs packages, so you don't need Node.js or npm as well.

```bash
# Check which version you have
bun --version

# Install Bun, or get the newest version
curl -fsSL https://bun.sh/install | bash
```

## Create an app

1. Make the project. This creates a folder called `my-app`.

   ```bash
   bun create swift-rust@latest my-app --yes
   ```

2. Go into the folder and install its packages.

   ```bash
   cd my-app
   bun install
   ```

3. Start it.

   ```bash
   bun run dev
   ```

4. Open [localhost:3210](http://localhost:3210) in your browser. You should see the starter's home page.

> [!TIP]
> Leave the terminal open while you work. It shows each request, and any mistake with the file and line where it happened. Press Control and C to stop.

## Make your first change

Open `src/app/page.tsx` in your editor, replace what is there, and save. The browser updates by itself.

```tsx src/app/page.tsx
export default function HomePage() {
  return (
    <main>
      <h1>It works</h1>
      <p>I changed this page.</p>
    </main>
  );
}
```

```browser /
### It works
I changed this page.
```

## Choose what comes with it

`--yes` accepts every default. Without it, you are asked a question at a time. You can also answer in the command:

```bash
bun create swift-rust@latest my-app --minimal --no-tailwind --yes
```

| Option | What you get |
|---|---|
| `--full` | A small finished app with a blog, a gallery, a form and an API. This is the default. |
| `--minimal` | One page and the setup around it. |
| `--js` | JavaScript instead of TypeScript. |
| `--no-tailwind` | No Tailwind CSS. |
| `--shadcn` | shadcn/ui components instead of [swift-rust ui](https://ui.multivrs.space). |
| `--no-ui` | No ready-made components. |
| `--no-src-dir` | Your code in `app` instead of `src/app`. |
| `--eslint` | ESLint instead of Biome for finding mistakes. |
| `--install` | Runs `bun install` for you. |

The language, Tailwind and component options apply to the minimal starter. The full starter always uses TypeScript and Tailwind CSS.

## If it doesn't start

- **Requires Bun.** Your Bun is missing or too old. Run the install command at the top of this page.
- **The page doesn't open.** Read the address in the terminal. If port 3210 is taken, start on another with `bun run dev --port 4000`.
- **Something else.** Look in [Fix common problems](/docs/guides/troubleshooting).
