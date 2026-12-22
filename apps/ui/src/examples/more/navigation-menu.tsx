"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

/** Plain links beside a menu: An item doesn't need a menu. Leave the trigger out, and put a link in its place. */
export function Mixed() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/docs/components">
              <span className="font-medium">Lamps</span>
              <span className="block text-muted-foreground">For desks and ceilings</span>
            </NavigationMenuLink>
            <NavigationMenuLink href="/docs/theming">
              <span className="font-medium">Shades</span>
              <span className="block text-muted-foreground">Linen, paper and glass</span>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="about">
          <NavigationMenuLink href="/docs">About us</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
