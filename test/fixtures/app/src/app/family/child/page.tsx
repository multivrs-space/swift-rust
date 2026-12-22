"use bun";
import { useLoaderData } from "swift-rust/router";

export default function ChildPage() {
  const data = useLoaderData<{ name: string }>();
  return <p data-name={data?.name}>family</p>;
}
