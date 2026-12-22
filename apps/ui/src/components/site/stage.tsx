import type { ReactNode } from "react";
import type { Design } from "@/components/ui/design";
import { stageClass } from "@/lib/designs";

// These are bare text or controls, so a busy set would make them hard to read.
const ON_A_CARD = new Set(
  "accordion breadcrumb checkbox collapsible field form input input-otp kbd label marker message native-select navigation-menu pagination progress questionnaire radio-group scroll-area select separator skeleton slider spinner stepper switch table tabs textarea trace typography".split(
    " ",
  ),
);

/** An example, on a card when it has no surface of its own. */
export function OnStage({ slug, children }: { slug: string; children: ReactNode }) {
  if (!ON_A_CARD.has(slug)) return <>{children}</>;
  return (
    <div className="ui-card flex w-fit min-w-[min(100%,20rem)] max-w-full justify-center rounded-2xl border border-border bg-card p-6 text-card-foreground">
      {children}
    </div>
  );
}

/** Shows a component in a design. `StyleSwitcher` changes every stage in its scope. */
export function Stage({
  design = "flat",
  className = "",
  children,
}: {
  design?: Design;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-stage={design}
      data-layout={className}
      className={`${stageClass(design)} ${className}`}
    >
      {children}
    </div>
  );
}
