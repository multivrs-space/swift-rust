import type { ApiContext } from "./types";

export async function POST({ request, body }: ApiContext) {
  const type = request.headers.get("content-type") ?? "";
  if (type.startsWith("multipart/")) {
    const form = await request.formData();
    const file = form.get("file") as File;
    return { body, name: file.name, text: await file.text(), title: form.get("title") };
  }
  if (type === "application/octet-stream")
    return { body, size: (await request.arrayBuffer()).byteLength };
  if (type === "application/x-www-form-urlencoded") {
    return { body, title: (await request.formData()).get("title") };
  }
  return { body, json: await request.json() };
}
