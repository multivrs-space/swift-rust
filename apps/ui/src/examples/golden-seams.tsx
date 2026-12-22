import { GoldenSeams } from "@/components/ui/golden-seams";

export default function Example() {
  return (
    <div className="py-10 text-center">
      <GoldenSeams as="h3" className="text-7xl leading-none font-black sm:text-9xl">
        Mended
      </GoldenSeams>
      <p className="mt-8 text-sm text-muted-foreground">Move over the letters, or break one.</p>
    </div>
  );
}
