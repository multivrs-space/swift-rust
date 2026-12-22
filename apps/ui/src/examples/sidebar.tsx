"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function Example() {
  return (
    <div className="h-64 w-full overflow-hidden rounded-xl border border-border">
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="font-medium">Harbour</SidebarHeader>
          <SidebarContent>
            <SidebarGroupLabel>Shop</SidebarGroupLabel>
            <SidebarItem active>Orders</SidebarItem>
            <SidebarItem>Customers</SidebarItem>
            <SidebarItem asChild>
              <a href="/docs">Help</a>
            </SidebarItem>
          </SidebarContent>
        </Sidebar>
        <main className="h-64 flex-1 p-3">
          <SidebarTrigger />
        </main>
      </SidebarProvider>
    </div>
  );
}
