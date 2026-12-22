"use client";

import { Box, Home, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

/** With icons and links: Use `asChild` to make each item a real link, so people can open it in a new tab. Mark the open page with `active`. */
export function WithIcons() {
  return (
    <div className="h-64 w-full overflow-hidden rounded-xl border border-border">
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="font-medium">Harbour</SidebarHeader>
          <SidebarContent>
            <SidebarItem asChild active>
              <a href="#home" aria-current="page">
                <Home className="size-4" aria-hidden /> Home
              </a>
            </SidebarItem>
            <SidebarItem asChild>
              <a href="#stock">
                <Box className="size-4" aria-hidden /> Stock
              </a>
            </SidebarItem>
            <SidebarItem asChild>
              <a href="#team">
                <Users className="size-4" aria-hidden /> Team
              </a>
            </SidebarItem>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 p-3">
          <SidebarTrigger />
        </main>
      </SidebarProvider>
    </div>
  );
}

/** Closed to begin with: `defaultOpen={false}` gives the page all the room until someone asks for the menu. */
export function StartsClosed() {
  return (
    <div className="h-48 w-full overflow-hidden rounded-xl border border-border">
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarContent>
            <SidebarItem active>Inbox</SidebarItem>
            <SidebarItem>Archive</SidebarItem>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 p-3">
          <SidebarTrigger />
        </main>
      </SidebarProvider>
    </div>
  );
}
