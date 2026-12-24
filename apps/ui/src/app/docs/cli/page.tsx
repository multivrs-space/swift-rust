import type { Metadata } from "swift-rust";
import { Code, DocH2, DocHeader, DocP, DocPager, InlineCode } from "@/components/site/doc";

export const metadata: Metadata = {
  title: "CLI",
  description: "Use the @swift-rust/ui CLI to init, add, update, and list components.",
};

export default function CliPage() {
  return (
    <article className="mx-auto max-w-4xl">
      <DocHeader
        title="CLI"
        lead="The @swift-rust/ui CLI scaffolds the cn() helper and copies component source into your project."
      />

      <DocH2>init</DocH2>
      <DocP>
        Adds <InlineCode>lib/utils.ts</InlineCode> (the <InlineCode>cn()</InlineCode> helper) and
        its dependencies. Run once per project.
      </DocP>
      <Code>bunx @swift-rust/ui init</Code>

      <DocH2>add</DocH2>
      <DocP>Copy one or more components into your project.</DocP>
      <Code>{`bunx @swift-rust/ui add button card input
bunx @swift-rust/ui add --all          # everything
bunx @swift-rust/ui add dialog --overwrite`}</Code>
      <DocP>
        Paths are detected from your project: a <InlineCode>src/</InlineCode> layout writes to{" "}
        <InlineCode>src/components/ui</InlineCode>, otherwise <InlineCode>components/ui</InlineCode>
        .
      </DocP>
      <DocP>
        The first time, it also copies <InlineCode>designs.css</InlineCode>, which holds the styles,
        and imports it in your <InlineCode>globals.css</InlineCode>.
      </DocP>

      <DocH2>update</DocH2>
      <DocP>
        Updates <InlineCode>@swift-rust/ui</InlineCode>, then the components already in your
        project. It lists the files first and asks before it writes them.
      </DocP>
      <Code>{`bunx @swift-rust/ui@latest update                # everything you added
bunx @swift-rust/ui@latest update button dialog  # only these
bunx @swift-rust/ui@latest update --yes          # without asking`}</Code>
      <DocP>
        A file you changed is listed and left as it is. Add <InlineCode>--overwrite</InlineCode> to
        replace those too, which removes your changes. Running a formatter over the files doesn’t
        count as a change.
      </DocP>
      <DocP>
        <InlineCode>--skip-install</InlineCode> leaves the package alone and updates the components
        to the version you have. Projects in JavaScript can’t be updated this way: add the component
        again instead.
      </DocP>
      <DocP>
        <InlineCode>swift-rust update</InlineCode> does this too, after it updates the framework.
      </DocP>

      <DocH2>list</DocH2>
      <DocP>Browse everything available in the registry.</DocP>
      <Code>bunx @swift-rust/ui list</Code>

      <DocPager
        prev={{ href: "/docs/theming", label: "Theming" }}
        next={{ href: "/docs/components", label: "Components" }}
      />
    </article>
  );
}
