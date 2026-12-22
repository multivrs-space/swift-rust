"use client";

import { useState } from "react";
import { Bubble } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { MessageScroller } from "@/components/ui/message-scroller";

export default function Example() {
  const [messages, setMessages] = useState([
    "Did the parcel arrive?",
    "Yes, this morning.",
    "Was anything missing?",
    "No, everything is here.",
    "Good. I'll close the ticket.",
    "Thank you!",
  ]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <MessageScroller className="h-64 rounded-xl border border-border bg-background">
        {messages.map((text, index) => (
          <Message
            key={text}
            side={index % 2 ? "end" : "start"}
            author={index % 2 ? "You" : "Lin"}
            hideAuthor
          >
            <Bubble side={index % 2 ? "end" : "start"}>{text}</Bubble>
          </Message>
        ))}
      </MessageScroller>
      <Button
        variant="outline"
        onClick={() => setMessages([...messages, `Message ${messages.length + 1}`])}
      >
        Add a message
      </Button>
    </div>
  );
}
