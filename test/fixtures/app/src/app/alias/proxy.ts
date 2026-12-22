import { rewrite } from "swift-rust/router";

export default function proxy() {
  rewrite("/headed");
}
