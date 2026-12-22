import { LinkButton } from "@/components/ui/link-button";

/** Where the arrow points: `auto` reads the address. Links inside your site point forward, other sites point up and out, and `back` points the other way. */
export function Arrows() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <LinkButton href="/docs" arrow="back" variant="outline">
        Back
      </LinkButton>
      <LinkButton href="/docs/components" arrow="forward">
        Next
      </LinkButton>
      <LinkButton href="https://react.dev" arrow="auto" variant="secondary">
        React
      </LinkButton>
    </div>
  );
}

/** In a new tab: `newTab` opens another tab, and tells screen readers that it will. Use it when leaving would lose someone's work. */
export function NewTab() {
  return (
    <LinkButton href="https://react.dev" newTab variant="ghost">
      Read about React
    </LinkButton>
  );
}

/** Sizes: The same ones as Button, so a link and a button can sit side by side. */
export function Sizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <LinkButton href="/docs" size="sm">
        Small
      </LinkButton>
      <LinkButton href="/docs">Default</LinkButton>
      <LinkButton href="/docs" size="lg">
        Large
      </LinkButton>
    </div>
  );
}

/** Not available yet: `disabled` keeps the words but takes the link away, so it can't be followed or focused. */
export function Disabled() {
  return (
    <LinkButton href="/docs" disabled>
      Tickets go on sale Friday
    </LinkButton>
  );
}
