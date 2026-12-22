import { AspectRatio } from "@/components/ui/aspect-ratio";

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <AspectRatio ratio={16 / 9}>
        <img
          src="/images/towers.jpg"
          alt="Two glass office towers seen from the street"
          className="size-full rounded-xl object-cover"
        />
      </AspectRatio>
    </div>
  );
}
