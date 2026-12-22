import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DirectionProvider } from "@/components/ui/direction";

export default function Example() {
  return (
    <DirectionProvider dir="rtl">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>مرحبا</CardTitle>
        </CardHeader>
        <CardContent>يبدأ النص من اليمين.</CardContent>
      </Card>
    </DirectionProvider>
  );
}
