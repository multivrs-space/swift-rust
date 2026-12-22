import { JellyLetters } from "@/components/ui/jelly-letters";

export default function Example() {
  return (
    <div className="py-12 text-center">
      <JellyLetters as="h3" className="text-7xl leading-none font-black sm:text-9xl">
        Wobble
      </JellyLetters>
      <p className="mt-10 text-sm text-muted-foreground">Pull a letter and let go, or press one.</p>
    </div>
  );
}
