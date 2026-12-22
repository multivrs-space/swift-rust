import { StoryReel, StorySlide } from "@/components/ui/story-reel";

const STEPS = [
  {
    label: "Mix",
    text: "Flour, water, salt and yeast. Stir until no dry flour is left.",
    colour: "bg-amber-800",
  },
  { label: "Wait", text: "Cover the bowl and leave it for twelve hours.", colour: "bg-teal-800" },
  {
    label: "Bake",
    text: "Forty minutes in a hot, heavy pot. Take the lid off for the last ten.",
    colour: "bg-red-800",
  },
];

/** At your own pace: With `autoPlay={false}` nothing moves until someone presses play, taps, or uses the arrow keys. Good for steps people follow. */
export function OwnPace() {
  return (
    <StoryReel label="Bread in three steps" heading="Bread in three steps" autoPlay={false}>
      {STEPS.map(({ label, text, colour }, index) => (
        <StorySlide key={label} label={label} seconds={8} className={colour}>
          <p className="text-7xl font-semibold tabular-nums">{index + 1}</p>
          <p className="mt-4 text-2xl font-semibold">{label}</p>
          <p className="mt-2 leading-relaxed">{text}</p>
        </StorySlide>
      ))}
    </StoryReel>
  );
}
