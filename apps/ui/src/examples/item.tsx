import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

export default function Example() {
  return (
    <Item className="w-full max-w-md">
      <ItemMedia aria-hidden>SR</ItemMedia>
      <ItemContent>
        <ItemTitle>harbour-web</ItemTitle>
        <ItemDescription>Updated 12 minutes ago</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          Open
        </Button>
      </ItemActions>
    </Item>
  );
}
