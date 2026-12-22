import { Check, UserPlus } from "lucide-react";
import { Marker } from "@/components/ui/marker";

/** With an icon: `icon` goes first. It helps when several kinds of note follow each other. */
export function WithIcon() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <Marker icon={<UserPlus aria-hidden />}>Ada added Sam</Marker>
      <Marker icon={<Check aria-hidden />}>Lin marked this as done</Marker>
    </div>
  );
}

/** Where new messages begin: A divider with a word in it. Remove it once they have been read. */
export function NewMessages() {
  return (
    <div className="grid w-full max-w-md gap-4 text-sm">
      <p>See you on Friday.</p>
      <Marker variant="divider">New</Marker>
      <p>Friday is a holiday. Shall we say Monday?</p>
    </div>
  );
}

/** While a reply is on its way: `busy` with the `status` variant shows that something is happening, and tells screen readers. */
export function Busy() {
  return (
    <Marker variant="status" busy>
      Looking through 12 files
    </Marker>
  );
}
