import { TextWake } from "@/components/ui/text-wake";

/** Calm water: A lower `strength` and a shorter `reach` suit smaller text. Without `intro` nothing moves until someone does. */
export function CalmWater() {
  return (
    <TextWake
      as="p"
      strength={0.5}
      reach={50}
      intro={false}
      className="max-w-md text-xl leading-relaxed"
    >
      Boats leave the harbor at six. Bring a warm coat, some bread, and nothing you would mind
      getting wet.
    </TextWake>
  );
}
