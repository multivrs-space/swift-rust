"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";

const BOOKS = ["Slack Water", "The Sea Wall", "Low Tide", "Salt", "Harbour Lights", "Driftwood"];

/** Through a list: Cut the list to one page yourself. Pages count from 1, so take one away when you work out where to start. */
export function OverList() {
  const [page, setPage] = useState(1);
  const size = 2;
  return (
    <div className="grid justify-items-center gap-4 text-sm">
      <ul className="grid h-12 gap-1 text-center">
        {BOOKS.slice((page - 1) * size, page * size).map((book) => (
          <li key={book}>{book}</li>
        ))}
      </ul>
      <Pagination page={page} total={Math.ceil(BOOKS.length / size)} onChange={setPage} />
    </div>
  );
}

/** Very many pages: The ones in the middle are left out, and the first and last always show. */
export function ManyPages() {
  const [page, setPage] = useState(48);
  return <Pagination page={page} total={96} onChange={setPage} />;
}
