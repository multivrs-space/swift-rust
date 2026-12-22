import { BadSignal } from "@/components/ui/bad-signal";

export default function Example() {
  return (
    <div className="py-10 text-center">
      <BadSignal
        as="h3"
        className="text-5xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-7xl"
      >
        Channel 7 after dark
      </BadSignal>
      <p className="mt-6 text-sm text-muted-foreground">Move over the words, or press them.</p>
    </div>
  );
}
