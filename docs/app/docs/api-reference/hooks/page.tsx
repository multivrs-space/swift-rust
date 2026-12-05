import { DocArticle } from "@/app/components/doc-article";
export const metadata = { title: "Hooks" };

export default function HooksRefPage() {
  return (
    <DocArticle>
      <h1>Hooks</h1>
      <p>
        Swift Rust works with the standard React hooks. The navigation hooks below come from{" "}
        <code>swift-rust/router</code> and mirror <code>next/navigation</code>. They read the
        request on the server and stay current through client navigation in the browser.
      </p>

      <h2>
        <code>useRouter</code>
      </h2>
      <p>
        Navigate programmatically: <code>push</code>, <code>replace</code>, <code>back</code>,{" "}
        <code>forward</code>, <code>prefetch</code>, and <code>refresh</code>, which re-renders the
        current route from the server while client state stays put. Pass{" "}
        <code>{"{ scroll: false }"}</code> to keep the scroll position.
      </p>
      <div className="code-block">
        <div className="code-block-header">
          <span>usage</span>
        </div>
        <pre>
          <code>{`"use client";
import { useRouter } from "swift-rust/router";

export function Component() {
  const router = useRouter();
  return <button onClick={() => router.push("/dashboard")}>Go</button>;
}`}</code>
        </pre>
      </div>

      <h2>
        <code>usePathname</code>
      </h2>
      <p>Get the current URL path.</p>
      <div className="code-block">
        <div className="code-block-header">
          <span>usage</span>
        </div>
        <pre>
          <code>{`"use client";
import { usePathname } from "swift-rust/router";

export function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = pathname === href;
  return <a href={href} aria-current={active ? "page" : undefined}>{children}</a>;
}`}</code>
        </pre>
      </div>

      <h2>
        <code>useSearchParams</code>
      </h2>
      <p>Read the current URL's search params.</p>
      <div className="code-block">
        <div className="code-block-header">
          <span>usage</span>
        </div>
        <pre>
          <code>{`"use client";
import { useSearchParams } from "swift-rust/router";

export function Component() {
  const params = useSearchParams();
  return <p>Query: {params.get("q")}</p>;
}`}</code>
        </pre>
      </div>

      <h2>
        <code>useParams</code>
      </h2>
      <p>Read the dynamic params of the current route.</p>
      <div className="code-block">
        <div className="code-block-header">
          <span>usage</span>
        </div>
        <pre>
          <code>{`"use client";
import { useParams } from "swift-rust/router";

export function PostBadge() {
  const { slug } = useParams<{ slug: string }>();
  return <span>{slug}</span>;
}`}</code>
        </pre>
      </div>
    </DocArticle>
  );
}
