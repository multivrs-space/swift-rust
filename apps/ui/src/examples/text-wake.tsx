import { TextWake } from "@/components/ui/text-wake";

export default function Example() {
  return (
    <div className="max-w-xl py-10 text-center">
      <TextWake
        as="h3"
        className="text-5xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-6xl"
      >
        The tide comes in twice a day
      </TextWake>
      <p className="mt-6 text-sm text-muted-foreground">
        Move through the words, or press one of them.
      </p>
    </div>
  );
}
