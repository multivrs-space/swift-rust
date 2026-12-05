export function GET({ params }: { params: { platform: string } }) {
  return new Response(null, {
    status: 302,
    headers: {
      location: `https://example.com/releases/${params.platform}`,
      "cache-control": "no-store",
    },
  });
}
