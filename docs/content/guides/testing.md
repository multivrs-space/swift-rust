Bun has a test runner built in. Start with the functions that would hurt most if they were wrong, then check that your most important pages answer.

## Test a function

Put the test beside the code, with `.test` in its name.

```ts lib/price.ts
export function withDiscount(pence: number, percent: number) {
  return Math.round(pence * (1 - percent / 100));
}
```

```ts lib/price.test.ts
import { expect, test } from "bun:test";
import { withDiscount } from "./price";

test("takes the discount off", () => {
  expect(withDiscount(1000, 15)).toBe(850);
});

test("rounds to a whole penny", () => {
  expect(withDiscount(999, 10)).toBe(899);
});
```

```bash
bun test
```

`bun test --watch` runs them again each time you save.

## Test a loader or a route

They are functions too. Call them with the parts of the request they use.

```ts app/api/todos/route.test.ts
import { expect, test } from "bun:test";
import { POST } from "./route";

test("refuses a todo without a title", async () => {
  const call = { body: {}, params: {}, searchParams: {}, query: {} };
  const request = new Request("http://localhost/api/todos", { method: "POST" });
  const response = (await POST({ ...call, request })) as Response;
  expect(response.status).toBe(400);
});
```

## Test whole pages

Build your app, start it, and ask for pages the way a browser does. This catches mistakes that only appear in the finished build, such as a missing `"use bun"`.

```ts test/pages.test.ts
import { afterAll, beforeAll, expect, test } from "bun:test";

const site = "http://localhost:4100";
let server: Bun.Subprocess;

beforeAll(async () => {
  server = Bun.spawn(["bun", "server.mjs"], { cwd: "dist", env: { ...process.env, PORT: "4100" } });
  for (let tries = 0; tries < 50; tries++) {
    if (await fetch(site).catch(() => null)) return;
    await Bun.sleep(100);
  }
  throw new Error("The server didn't start");
});

afterAll(() => server.kill());

test("the home page has a heading", async () => {
  const page = await fetch(site);
  expect(page.status).toBe(200);
  expect(await page.text()).toContain("<h1");
});

test("strangers can't open the admin page", async () => {
  const page = await fetch(`${site}/admin`, { redirect: "manual" });
  expect(page.status).toBe(307);
});
```

```bash
bun run build && bun test
```

## Test clicking and typing

For what happens in a real browser, use [Playwright](https://playwright.dev). Point it at the same finished build.

```ts test/browser.spec.ts
import { expect, test } from "@playwright/test";

test("someone can sign the guestbook", async ({ page }) => {
  await page.goto("http://localhost:4100");
  await page.getByPlaceholder("Your name").fill("Ada");
  await page.getByPlaceholder("Your message").fill("Hello");
  await page.getByRole("button", { name: "Sign the guestbook" }).click();
  await expect(page.getByText("Ada wrote: Hello")).toBeVisible();
});
```

These are slower, so keep them for the few things your app can't live without.
