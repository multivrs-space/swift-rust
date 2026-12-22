import { StoryReel, StorySlide } from "@/components/ui/story-reel";

export default function Example() {
  return (
    <StoryReel label="A walk through the city" heading="Saturday walk">
      <StorySlide label="Start at the round towers">
        <img
          src="/images/towers.jpg"
          alt="Two round towers with curved balconies"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <p className="text-3xl font-semibold tracking-tight [text-shadow:0_1px_12px_rgb(0_0_0/0.8)]">
          Start at the round towers
        </p>
      </StorySlide>
      <StorySlide label="Then look up">
        <img
          src="/images/skyscrapers.jpg"
          alt="Brick and glass skyscrapers from below"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <p className="text-3xl font-semibold tracking-tight [text-shadow:0_1px_12px_rgb(0_0_0/0.8)]">
          Then look up
        </p>
      </StorySlide>
      <StorySlide label="Join the next walk" seconds={8} className="bg-orange-700">
        <p className="text-4xl font-semibold tracking-tight">Next walk: Saturday at ten</p>
        <a
          href="#example"
          className="mt-6 self-start rounded-full bg-white px-5 py-3 text-sm font-medium text-neutral-950"
        >
          Save me a place
        </a>
      </StorySlide>
    </StoryReel>
  );
}
