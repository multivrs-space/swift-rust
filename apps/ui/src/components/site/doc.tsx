import type { ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";

export function DocHeader({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="mb-10">
      <h1 className="text-5xl font-medium tracking-[-0.045em]">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">{lead}</p>
    </div>
  );
}

export function DocH2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mt-14 scroll-mt-28 text-2xl font-medium tracking-tight">
      {children}
    </h2>
  );
}

export function DocP({ children }: { children: ReactNode }) {
  return <p className="mt-4 leading-relaxed text-fg-muted">{children}</p>;
}

export function Code({ children, filename }: { children: string; filename?: string }) {
  return (
    <CodeBlock
      className="mt-4"
      code={children}
      filename={filename}
      language={/^(bunx?|npx?|#|cd|curl)\b/.test(children) ? "text" : "tsx"}
    />
  );
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
      {children}
    </code>
  );
}

// Docs page-to-page navigation footer (prev / next).
export function DocPager({
  prev,
  next,
}: {
  prev?: { href: string; label: string };
  next?: { href: string; label: string };
}) {
  return (
    <div className="mt-16 flex items-center justify-between gap-4 border-t border-border pt-6 text-sm">
      {prev ? (
        <a href={prev.href} className="text-fg-muted transition-colors hover:text-fg">
          ← {prev.label}
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a href={next.href} className="text-fg-muted transition-colors hover:text-fg">
          {next.label} →
        </a>
      ) : (
        <span />
      )}
    </div>
  );
}
