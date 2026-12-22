import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bubble, BubbleGroup } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageList } from "@/components/ui/message";

/** With something below: `footer` holds small actions or a delivery note. */
export function WithFooter() {
  return (
    <MessageList className="w-full max-w-lg">
      <Message
        author="Assistant"
        footer={
          <Button variant="ghost" size="xs">
            Copy
          </Button>
        }
      >
        <Bubble variant="plain">Three trains leave before noon. The 09:14 is the cheapest.</Bubble>
      </Message>
      <Message side="end" author="You" hideAuthor footer="Read">
        <Bubble side="end">Book the 09:14.</Bubble>
      </Message>
    </MessageList>
  );
}

/** Several from one person: Put them in a `BubbleGroup` inside one `Message`, so the name and picture show only once. */
export function Grouped() {
  return (
    <Message
      className="w-full max-w-lg"
      author="Lin"
      time="14:02"
      dateTime="2026-06-18T14:02"
      avatar={
        <Avatar size="sm">
          <AvatarFallback>LK</AvatarFallback>
        </Avatar>
      }
    >
      <BubbleGroup>
        <Bubble>I'm at the station.</Bubble>
        <Bubble>Platform 4, by the clock.</Bubble>
      </BubbleGroup>
    </Message>
  );
}
