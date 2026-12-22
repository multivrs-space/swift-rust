import { Billboard } from "@/components/ui/billboard";

/** Your own posters: Give a poster its own `background` and `color`. With `every={0}` it only turns when someone presses it. */
export function YourOwnPosters() {
  return (
    <div className="w-full max-w-md">
      <Billboard
        every={0}
        posters={[
          { text: "Fresh ice", background: "#cffafe", color: "#164e63" },
          { text: "Two scoops", background: "#be185d", color: "#fdf2f8" },
          { text: "Closed on rainy days", background: "#14532d", color: "#ecfccb" },
        ]}
        className="text-4xl"
      />
    </div>
  );
}
