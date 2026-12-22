import { CardFan, FanCard } from "@/components/ui/card-fan";

const LOAVES = [
  { name: "Rye", time: "14 h", note: "Dark and sour" },
  { name: "Spelt", time: "9 h", note: "Soft and nutty" },
  { name: "Sourdough", time: "24 h", note: "Thick crust" },
  { name: "Focaccia", time: "6 h", note: "Olive oil and salt" },
  { name: "Brioche", time: "10 h", note: "Butter and eggs" },
];

export default function Example() {
  return (
    <CardFan label="Breads we teach">
      {LOAVES.map(({ name, time, note }) => (
        <FanCard key={name} href="#example" className="justify-between">
          <span className="text-lg font-semibold tracking-tight">{name}</span>
          <span>
            <span className="block text-3xl font-semibold tabular-nums">{time}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{note}</span>
          </span>
        </FanCard>
      ))}
    </CardFan>
  );
}
