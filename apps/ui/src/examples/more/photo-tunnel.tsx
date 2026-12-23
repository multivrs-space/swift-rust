import { PhotoTunnel } from "@/components/ui/photo-tunnel";

/** A light tunnel with a headline: What you put inside stays in the middle. Here the walls are light, there are fewer photos, and with `wheel={false}` the page scrolls as usual. */
export function ALightTunnelWithAHeadline() {
  return (
    <PhotoTunnel
      label="Photos from the studio"
      background="#f4f1ea"
      accents={["#ff5a36", "#ffc46b"]}
      lanes={4}
      gap={0.06}
      radius={0.16}
      fill={0.24}
      accentFill={0.1}
      speed={0.4}
      wheel={false}
      className="h-[28rem]"
      photos={[
        { src: "/images/towers.jpg", alt: "Round towers, seen from below" },
        { src: "/images/portrait.jpg", alt: "A person smiling, eyes closed" },
        { src: "/images/spire.jpg", alt: "The top of a tower with two masts" },
        { src: "/images/collage.jpg", alt: "A person among glowing cubes" },
      ]}
    >
      <h3 className="rounded-2xl bg-[#f4f1ea] px-6 py-4 text-center text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
        Ten years of work
      </h3>
    </PhotoTunnel>
  );
}
