"use client";

import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";

const ORDERS = [
  { id: "1042", customer: "Ada Obi", total: 48, paid: true },
  { id: "1043", customer: "Lin Kovač", total: 120, paid: false },
  { id: "1044", customer: "Sam Mbeki", total: 15.5, paid: true },
];

/** Draw a cell yourself: `render` gets the whole row, and returns what to show. The column still sorts by the original value. */
export function CustomCells() {
  return (
    <DataTable
      className="w-full max-w-lg"
      data={ORDERS}
      columns={[
        { key: "customer", header: "Customer", sortable: true },
        {
          key: "paid",
          header: "Status",
          render: (order) => (
            <Badge variant={order.paid ? "success" : "warning"}>
              {order.paid ? "Paid" : "Due"}
            </Badge>
          ),
        },
        {
          key: "total",
          header: "Total",
          sortable: true,
          className: "text-right tabular-nums",
          render: (order) => `€${order.total.toFixed(2)}`,
        },
      ]}
    />
  );
}

/** With a link in each row: Link the name to its page. Don't make the whole row clickable, because then nobody can copy text from it. */
export function WithLinks() {
  return (
    <DataTable
      className="w-full max-w-lg"
      data={ORDERS}
      columns={[
        {
          key: "id",
          header: "Order",
          render: (order) => (
            <a href={`#order-${order.id}`} className="font-medium underline underline-offset-4">
              #{order.id}
            </a>
          ),
        },
        { key: "customer", header: "Customer" },
      ]}
    />
  );
}

/** Numbers at the end: Line numbers up on the right with `className`, so that people can compare them at a glance. */
export function Numbers() {
  return (
    <DataTable
      columns={[
        { key: "city", header: "City", sortable: true },
        {
          key: "guests",
          header: "Guests",
          sortable: true,
          className: "text-right tabular-nums",
          render: (row) => row.guests.toLocaleString("en-GB"),
        },
      ]}
      data={[
        { city: "Lagos", guests: 12840 },
        { city: "Oslo", guests: 960 },
        { city: "Seoul", guests: 4215 },
      ]}
    />
  );
}
