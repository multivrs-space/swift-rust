import { redirect } from "swift-rust/router";

export function GET() {
  redirect("/api/items");
}
