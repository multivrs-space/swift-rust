`swift-rust.config.json` is at the top of your project. You can delete it, and everything still works.

```json swift-rust.config.json
{
  "target": "multivrs",
  "autoApplyGuard": true
}
```

## Settings

| Setting | Values | What it does |
|---|---|---|
| `target` | `"multivrs"`, `"vercel"` | [What the build writes](/docs/getting-started/deploying). `--target` in the command comes first. |
| `autoApplyGuard` | `true`, `false` | Runs every [`guard.ts`](/docs/routing/guard) without `"use guard"`. Off by default. |

## Settings that do nothing yet

New projects also contain `rendering`, `image`, `font` and `pdf`. Nothing reads them yet, so you can remove them. In particular:

- To choose when a page is made, use [`"use bun"`](/docs/getting-started/rendering-modes).
- To load pictures from another site, give the [`Image`](/docs/api-reference/components/image) a `loader`.

## Other files that configure your app

| File | What it configures |
|---|---|
| `tsconfig.json` | TypeScript, and the `@/` short name. |
| `postcss.config.mjs` | Tailwind CSS. |
| `biome.json` or `eslint.config.mjs` | The tool that finds mistakes. |
| `.env` | [Keys and settings](/docs/guides/environment-variables). |
