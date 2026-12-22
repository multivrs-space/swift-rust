import { permanentRedirect } from "swift-rust/router";

export default function MovedPage() {
  permanentRedirect("/item/new");
}
