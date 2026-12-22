import { Bubble, BubbleGroup } from "@/components/ui/bubble";

/** Variants: Pick one look for each side of the conversation and keep to it. `plain` has no background, which suits long answers. */
export function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble>Default</Bubble>
      <Bubble variant="outline">Outline</Bubble>
      <Bubble variant="solid">Solid</Bubble>
      <Bubble variant="plain">Plain, for an answer that runs over several lines.</Bubble>
    </div>
  );
}

/** Several in a row: Wrap messages from one person in a `BubbleGroup`. They sit closer together, so it is clear they belong to each other. */
export function Grouped() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup>
        <Bubble>The boiler man came.</Bubble>
        <Bubble>It needs a new valve.</Bubble>
        <Bubble>He can do it on Thursday.</Bubble>
      </BubbleGroup>
      <Bubble side="end" variant="solid">
        Thursday works.
      </Bubble>
    </div>
  );
}

/** A picture or a link: A bubble takes any content. The `plain` variant leaves out the background, so a picture isn't framed twice. */
export function WithPicture() {
  return (
    <Bubble variant="plain">
      <img
        src="/images/towers.jpg"
        alt="Two glass office towers"
        className="h-36 w-56 rounded-2xl object-cover"
      />
    </Bubble>
  );
}
