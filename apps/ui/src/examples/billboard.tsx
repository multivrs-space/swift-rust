import { Billboard } from "@/components/ui/billboard";

export default function Example() {
  return (
    <div className="w-full max-w-2xl py-6">
      <Billboard
        as="h3"
        posters={["Night market", "Every Friday", "Under the old bridge"]}
        className="text-5xl uppercase sm:text-7xl"
      />
    </div>
  );
}
