import { Marker } from "@/components/ui/marker";

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Marker variant="divider">Tuesday 18 June</Marker>
      <Marker>Lin joined the conversation</Marker>
      <Marker variant="status" busy>
        Looking through 12 files
      </Marker>
    </div>
  );
}
