import { TitleArc } from "@/components/ui/title-arc";

/** Picture on the right, with links: The first press chooses a title and the second one opens its `href`. With `every={0}` the list only turns when someone turns it. */
export function PictureOnTheRightWithLinks() {
  return (
    <TitleArc
      label="City guides"
      picture="right"
      every={0}
      className="max-w-3xl"
      items={[
        {
          title: "Copenhagen",
          note: "12 places",
          src: "/images/towers.jpg",
          alt: "Two round towers, seen from below",
          href: "#picture-on-the-right-with-links",
        },
        {
          title: "Chicago",
          note: "20 places",
          src: "/images/skyscrapers.jpg",
          alt: "Skyscrapers under a gray sky",
          href: "#picture-on-the-right-with-links",
        },
        {
          title: "Rotterdam",
          note: "9 places",
          src: "/images/round-tower.jpg",
          alt: "A round tower with many windows",
          href: "#picture-on-the-right-with-links",
        },
      ]}
    />
  );
}

/** Only titles: Leave out the picture for a list on its own. A higher `curve` bends it more, and with `loop={false}` it stops at both ends. */
export function OnlyTitles() {
  return (
    <TitleArc
      label="Songs"
      picture="none"
      curve={0.8}
      loop={false}
      accent="var(--color-emerald-500)"
      items={[
        { title: "Harbour Morning", note: "0:24" },
        { title: "Night Bus", note: "0:31" },
        { title: "Paper Boats", note: "0:28" },
        { title: "Corner Shop", note: "0:22" },
        { title: "Slow Tide", note: "0:35" },
      ]}
    />
  );
}
