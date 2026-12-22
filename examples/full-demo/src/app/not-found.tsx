import { Link } from "swift-rust/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">Nothing lives at this address.</p>
      <Link href="/" className="button mt-8">
        Go to the home page
      </Link>
    </div>
  );
}
