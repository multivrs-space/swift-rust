"use bun";

export default function CrashPage() {
  throw new Error("secret internal detail");
}
