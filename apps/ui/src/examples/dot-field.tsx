import { DotField } from "@/components/ui/dot-field";
import { LinkButton } from "@/components/ui/link-button";

export default function Example() {
  return (
    <DotField className="h-96 w-full bg-background p-6 text-foreground">
      <div className="flex max-w-xs flex-col items-center gap-5 text-center">
        <p className="text-balance text-3xl font-medium tracking-tight">
          Tide times for every harbour
        </p>
        <LinkButton href="#installation">Find your harbour</LinkButton>
      </div>
    </DotField>
  );
}
