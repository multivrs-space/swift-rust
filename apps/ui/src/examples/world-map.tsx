import { WorldMap } from "@/components/ui/world-map";

export default function Example() {
  return (
    <WorldMap
      label="Where the coffee beans travel from and to"
      places={[
        { name: "Lagos", at: [6.52, 3.38], detail: "Roasted here", side: "left" },
        { name: "Addis Ababa", at: [9.03, 38.74], detail: "Beans", side: "bottom" },
        { name: "São Paulo", at: [-23.55, -46.63], detail: "Beans", side: "bottom" },
        { name: "London", at: [51.51, -0.13], detail: "2 shops", side: "left" },
        { name: "New York", at: [40.71, -74.01], detail: "1 shop", side: "left" },
        { name: "Singapore", at: [1.35, 103.82], detail: "3 shops", side: "bottom" },
        { name: "Tokyo", at: [35.68, 139.69], detail: "1 shop" },
      ]}
      links={[
        ["Addis Ababa", "Lagos"],
        ["São Paulo", "Lagos"],
        ["Lagos", "London"],
        ["Lagos", "New York"],
        ["Lagos", "Singapore"],
        ["Singapore", "Tokyo"],
      ]}
    />
  );
}
