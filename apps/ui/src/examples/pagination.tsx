"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";

export default function Example() {
  const [page, setPage] = useState(3);
  return <Pagination page={page} total={12} onChange={setPage} />;
}
