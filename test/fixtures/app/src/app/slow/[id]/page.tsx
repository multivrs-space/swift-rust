"use bun";
import { notFound, redirect } from "swift-rust/router";
import { Counter } from "@/components/counter";

export default async function SlowPage({ params }: { params: { id: string } }) {
  if (params.id === "gone") notFound();
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (params.id === "missing") notFound();
  if (params.id === "moved") redirect("/slow/ok");
  if (params.id === "broken") throw new Error("secret internal detail");
  return (
    <main data-slow-page={params.id}>
      <Counter />
    </main>
  );
}
