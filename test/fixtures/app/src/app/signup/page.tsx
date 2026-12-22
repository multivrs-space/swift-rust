"use bun";
import { useActionData } from "swift-rust/router";

export default function SignupPage() {
  const data = useActionData<{ plan: string }>();
  return <p data-plan={data?.plan ?? "none"}>signup</p>;
}
