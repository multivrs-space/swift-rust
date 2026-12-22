import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/** With an icon: `EmptyMedia` holds an icon or a small picture. It is only decoration, so hide it from screen readers. */
export function WithIcon() {
  return (
    <Empty className="max-w-md">
      <EmptyMedia>
        <Inbox aria-hidden />
      </EmptyMedia>
      <EmptyTitle>You're up to date</EmptyTitle>
      <EmptyDescription>New messages show up here.</EmptyDescription>
    </Empty>
  );
}

/** When a search finds nothing: Repeat what was searched for, and offer a way out. */
export function NoResults() {
  return (
    <Empty className="max-w-md">
      <EmptyTitle>Nothing matches “blue lamp”</EmptyTitle>
      <EmptyDescription>Check the spelling, or look at everything we have.</EmptyDescription>
      <Button variant="outline" size="sm">
        Clear the search
      </Button>
    </Empty>
  );
}

/** When something went wrong: Say what happened in plain words, and offer to try again. */
export function Failed() {
  return (
    <Empty>
      <EmptyTitle>We couldn't load your orders</EmptyTitle>
      <EmptyDescription>Check your connection. Nothing has been lost.</EmptyDescription>
      <Button variant="outline">Try again</Button>
    </Empty>
  );
}
