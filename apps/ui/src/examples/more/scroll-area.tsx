import { ScrollArea } from "@/components/ui/scroll-area";

/** Sideways: Put a row inside that is wider than the box. The half-hidden item at the edge shows that there is more. */
export function Sideways() {
  return (
    <ScrollArea tabIndex={0} role="region" aria-label="Photos" className="w-full max-w-sm">
      <div className="flex w-max gap-3 pb-3">
        {["towers", "collage", "skyscrapers", "portrait"].map((name) => (
          <img
            key={name}
            src={`/images/${name}.jpg`}
            alt={name}
            className="h-28 w-40 rounded-lg object-cover"
          />
        ))}
      </div>
    </ScrollArea>
  );
}

/** A long text to agree to: Make it reachable with the keyboard, so that people without a mouse can scroll it too. */
export function Terms() {
  return (
    <ScrollArea
      tabIndex={0}
      role="region"
      aria-label="Terms"
      className="h-40 w-full max-w-sm rounded-xl border border-border p-4 text-sm leading-relaxed"
    >
      {[
        "Bring the boat back by six.",
        "Wear a life jacket.",
        "Stay inside the bay.",
        "Call us if the wind picks up.",
        "Tie it up at the blue post.",
        "Hand the key in at the desk.",
      ].map((rule) => (
        <p key={rule} className="mb-4">
          {rule}
        </p>
      ))}
    </ScrollArea>
  );
}
