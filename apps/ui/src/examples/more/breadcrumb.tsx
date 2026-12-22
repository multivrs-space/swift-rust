"use client";

import { House } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Your own separator: Set `separator` once, and every `BreadcrumbSeparator` inside uses it. */
export function CustomSeparator() {
  return (
    <Breadcrumb separator="›">
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Shop</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbLink href="/docs">Bags</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbPage>Harbour tote</BreadcrumbPage>
    </Breadcrumb>
  );
}

/** A long path: Put the middle steps in a menu. Keep the first and the last, because they tell people where they are. */
export function Collapsed() {
  return (
    <Breadcrumb>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Files</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Show folders in between">…</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild>
              <a href="/docs">2026</a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href="/docs/components">Invoices</a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbPage>June.pdf</BreadcrumbPage>
    </Breadcrumb>
  );
}

/** Icons and words: An icon beside the first link makes it easy to spot. Hide it from screen readers, since the word is already there. */
export function WithIcon() {
  return (
    <Breadcrumb>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">
          <span className="inline-flex items-center gap-1.5">
            <House aria-hidden className="size-4" /> Home
          </span>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbPage>Settings</BreadcrumbPage>
    </Breadcrumb>
  );
}
