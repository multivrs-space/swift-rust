"use bun";

export default async function FailPage() {
  await Promise.resolve();
  throw new Error("secret internal detail");
}
