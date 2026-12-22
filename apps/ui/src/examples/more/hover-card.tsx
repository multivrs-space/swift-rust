"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

/** A person: Show a little about someone without leaving the page. Phones have no hover, so the same facts must also be on the page you link to. */
export function Profile() {
  return (
    <p className="text-sm">
      Written by{" "}
      <HoverCard>
        <HoverCardTrigger>
          <a href="/docs" className="font-medium underline underline-offset-4">
            Lin Kovač
          </a>
        </HoverCardTrigger>
        <HoverCardContent className="flex gap-3">
          <Avatar>
            <AvatarFallback>LK</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">Lin Kovač</p>
            <p className="text-muted-foreground">Bakes bread, and writes about it.</p>
          </div>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}

/** Slower to open: `openDelay` is in milliseconds. Raise it when there are many links close together, so cards don't flash up as the pointer passes. */
export function Slower() {
  return (
    <HoverCard openDelay={700}>
      <HoverCardTrigger>
        <a href="/docs" className="text-sm underline underline-offset-4">
          Rest your pointer here
        </a>
      </HoverCardTrigger>
      <HoverCardContent align="center">It took most of a second.</HoverCardContent>
    </HoverCard>
  );
}

/** What is behind a link: Show enough for people to decide whether to follow it. */
export function LinkPreview() {
  return (
    <p className="max-w-sm text-sm">
      Every component follows the{" "}
      <HoverCard>
        <HoverCardTrigger asChild>
          <a href="/docs/theming" className="underline underline-offset-4">
            colours you set
          </a>
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-medium">Theming</p>
          <p className="mt-1 text-muted-foreground">Change them all in one file.</p>
        </HoverCardContent>
      </HoverCard>{" "}
      in one place.
    </p>
  );
}
