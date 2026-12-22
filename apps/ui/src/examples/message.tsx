import { Attachment } from "@/components/ui/attachment";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bubble } from "@/components/ui/bubble";
import { Message, MessageList } from "@/components/ui/message";

export default function Example() {
  return (
    <MessageList className="w-full max-w-lg">
      <Message
        author="Lin"
        time="09:41"
        dateTime="2026-06-18T09:41"
        avatar={
          <Avatar size="sm">
            <AvatarFallback>LK</AvatarFallback>
          </Avatar>
        }
      >
        <Bubble>Here is the signed contract.</Bubble>
        <Attachment name="contract.pdf" detail="310 KB" />
      </Message>
      <Message side="end" author="You" hideAuthor time="09:44" dateTime="2026-06-18T09:44">
        <Bubble side="end">Thanks, I'll file it.</Bubble>
      </Message>
    </MessageList>
  );
}
