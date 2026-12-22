"use bun";
import { rewrite } from "swift-rust/router";

export default function SpinPage() {
  rewrite("/spin");
}
