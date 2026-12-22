"use client";

import { DataTable } from "@/components/ui/data-table";

export default function Example() {
  return (
    <DataTable
      className="max-w-lg"
      columns={[
        { key: "name", header: "Name", sortable: true },
        { key: "role", header: "Role" },
        { key: "commits", header: "Commits", sortable: true },
      ]}
      data={[
        { name: "Ada", role: "Owner", commits: 128 },
        { name: "Lin", role: "Editor", commits: 42 },
        { name: "Sam", role: "Viewer", commits: 7 },
      ]}
    />
  );
}
