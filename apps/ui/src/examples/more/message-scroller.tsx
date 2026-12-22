"use client";

import { useState } from "react";
import { Bubble } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { MessageScroller } from "@/components/ui/message-scroller";

/** Load older messages: `onReachTop` runs when someone scrolls to the top. Add older ones to the start of your list, and their place is kept. */
export function LoadOlder() {
  const [first, setFirst] = useState(20);
  const numbers = Array.from({ length: 30 - first }, (_, index) => first + index);
  return (
    <MessageScroller
      label="Conversation"
      className="h-64 w-full max-w-md rounded-xl border border-border bg-background"
      onReachTop={() => setFirst(Math.max(0, first - 5))}
    >
      {numbers.map((number) => (
        <Message key={number} author="Lin" hideAuthor>
          <Bubble>Message {number + 1}</Bubble>
        </Message>
      ))}
    </MessageScroller>
  );
}

/** A log that keeps coming: It isn't only for chats. New lines stay in view until someone scrolls up. */
export function Log() {
  const [lines, setLines] = useState(["Started", "Read 12 files", "Built 4 pages"]);
  return (
    <div className="grid w-full max-w-md gap-3">
      <MessageScroller
        label="Build log"
        className="h-40 rounded-xl border border-border bg-background font-mono text-xs"
      >
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </MessageScroller>
      <Button
        variant="outline"
        onClick={() => setLines([...lines, `Built page ${lines.length + 2}`])}
      >
        Add a line
      </Button>
    </div>
  );
}
