import { PhotoLine } from "@/components/ui/photo-line";

/** One line in a storm: `rows={1}` hangs everything on one line, and `wind` goes up to 2. A photo with an `href` is a link. */
export function OneLineInAStorm() {
  return (
    <PhotoLine
      label="Places to visit"
      rows={1}
      wind={2}
      speed={40}
      photos={[
        {
          title: "Copenhagen",
          src: "/images/towers.jpg",
          alt: "Read about Copenhagen",
          href: "#one-line-in-a-storm",
        },
        {
          title: "Chicago",
          src: "/images/skyscrapers.jpg",
          alt: "Read about Chicago",
          href: "#one-line-in-a-storm",
        },
        {
          title: "The arcade",
          src: "/images/cube.jpg",
          alt: "Read about the arcade",
          href: "#one-line-in-a-storm",
        },
      ]}
    />
  );
}
