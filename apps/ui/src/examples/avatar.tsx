import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Example() {
  return (
    <Avatar size="lg">
      <AvatarImage src="/images/portrait.jpg" alt="Ada Obi" />
      <AvatarFallback>AO</AvatarFallback>
    </Avatar>
  );
}
