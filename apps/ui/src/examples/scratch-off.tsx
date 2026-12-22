import { ScratchOff } from "@/components/ui/scratch-off";

export default function Example() {
  return (
    <ScratchOff label="Scratch for your treat" className="max-w-sm">
      <div className="flex h-52 flex-col justify-between p-6 text-left">
        <p className="text-3xl font-semibold tracking-tight">A free cinnamon bun</p>
        <p className="flex items-end justify-between gap-4 text-sm text-muted-foreground">
          <span>Show this at the till before Sunday.</span>
          <span className="font-mono text-base text-foreground">BUN-42</span>
        </p>
      </div>
    </ScratchOff>
  );
}
