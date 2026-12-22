"use client";

import { useState } from "react";
import { Bubble, BubbleGroup, BubbleReaction } from "@/components/ui/bubble";

export default function Example() {
  const [reacted, setReacted] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup>
        <Bubble>Is the venue confirmed?</Bubble>
        <Bubble>I need to tell the caterers today.</Bubble>
      </BubbleGroup>
      <Bubble side="end">Yes, Friday at 18:00. The deposit is paid.</Bubble>
      <div className="flex justify-end">
        <BubbleReaction
          emoji="🎉"
          label="Celebrate"
          count={reacted ? 2 : 1}
          active={reacted}
          onClick={() => setReacted(!reacted)}
        />
      </div>
    </div>
  );
}
