export function GET() {
  return new Response("hello from route.ts", {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
