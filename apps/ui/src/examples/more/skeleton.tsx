import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** The same shape as what comes: Copy the size and place of the real content. Then nothing jumps when it arrives. */
export function CardShape() {
  return (
    <Card aria-hidden className="w-full max-w-xs overflow-hidden">
      <Skeleton className="h-32 rounded-none" />
      <CardHeader>
        <Skeleton className="h-5 w-2/3" />
      </CardHeader>
      <CardContent className="grid gap-2">
        <Skeleton className="h-3" />
        <Skeleton className="h-3 w-4/5" />
      </CardContent>
    </Card>
  );
}

/** Tell everyone: The grey shapes mean nothing to a screen reader. Hide them, and say that something is loading. */
export function Announced() {
  return (
    <div role="status" className="w-full max-w-xs">
      <span className="sr-only">Loading orders</span>
      <div aria-hidden className="grid gap-3">
        <Skeleton className="h-9" />
        <Skeleton className="h-9" />
        <Skeleton className="h-9" />
      </div>
    </div>
  );
}
