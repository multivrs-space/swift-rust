import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ROOMS = [
  { name: "Harbour view", price: 140, free: true },
  { name: "Garden", price: 95, free: false },
  { name: "Attic", price: 80, free: true },
];

/** From a list: Map over your data. Line numbers up on the right, with `tabular-nums` so the digits have the same width. */
export function FromList() {
  return (
    <Table className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>Room</TableHead>
          <TableHead>Tonight</TableHead>
          <TableHead className="text-right">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROOMS.map((room) => (
          <TableRow key={room.name}>
            <TableCell className="font-medium">{room.name}</TableCell>
            <TableCell>
              <Badge variant={room.free ? "success" : "outline"}>
                {room.free ? "Free" : "Taken"}
              </Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">€{room.price}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** With a total: Give the last row a stronger line and weight, and let its label cover the columns before the number. */
export function WithTotal() {
  return (
    <Table className="max-w-sm">
      <TableBody>
        <TableRow>
          <TableCell>Two nights</TableCell>
          <TableCell className="text-right tabular-nums">€280</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Breakfast</TableCell>
          <TableCell className="text-right tabular-nums">€32</TableCell>
        </TableRow>
        <TableRow className="border-t-2 font-semibold">
          <TableCell>Total</TableCell>
          <TableCell className="text-right tabular-nums">€312</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
