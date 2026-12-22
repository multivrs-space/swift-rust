import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Example() {
  return (
    <Table className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>0042</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell className="text-right tabular-nums">€120.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>0043</TableCell>
          <TableCell>Due</TableCell>
          <TableCell className="text-right tabular-nums">€86.50</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
