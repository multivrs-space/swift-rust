"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

export default function Example() {
  return (
    <HoverCard>
      <HoverCardTrigger>
        <a href="/docs" className="font-medium underline underline-offset-4">
          @ada
        </a>
      </HoverCardTrigger>
      <HoverCardContent>
        <p className="font-medium">Ada Obi</p>
        <p className="mt-1 text-muted-foreground">Works on billing. Based in Lagos.</p>
      </HoverCardContent>
    </HoverCard>
  );
}
