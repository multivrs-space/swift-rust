import { WordFlock } from "@/components/ui/word-flock";

export default function Example() {
  return (
    <div className="py-16 text-center">
      <WordFlock as="h3" className="text-6xl leading-[1.1] font-bold tracking-tight sm:text-9xl">
        Starlings
      </WordFlock>
      <p className="mt-8 text-sm text-muted-foreground">Come close, or press to scare them all.</p>
    </div>
  );
}
