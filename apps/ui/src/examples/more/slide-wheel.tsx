import { SlideWheel } from "@/components/ui/slide-wheel";

/** By hand, with links: With `every={0}` the tray only turns when someone turns it. A slide with an `href` makes its picture a link. */
export function ByHandWithLinks() {
  return (
    <SlideWheel
      label="City guides"
      every={0}
      slides={[
        {
          title: "Copenhagen",
          note: "12 places",
          src: "/images/towers.jpg",
          alt: "Open the Copenhagen guide",
          href: "#by-hand-with-links",
        },
        {
          title: "Chicago",
          note: "20 places",
          src: "/images/skyscrapers.jpg",
          alt: "Open the Chicago guide",
          href: "#by-hand-with-links",
        },
      ]}
    />
  );
}
