import { LinkButton } from "@/components/ui/link-button";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <LinkButton href="/docs" arrow="back" variant="ghost">
        All guides
      </LinkButton>
      <LinkButton href="/docs/installation" arrow="auto">
        Start building
      </LinkButton>
      <LinkButton
        href="https://github.com/multivrs-space/swift-rust"
        arrow="auto"
        variant="outline"
      >
        Source code
      </LinkButton>
    </div>
  );
}
