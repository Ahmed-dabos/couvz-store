"use client";

import {
  ArrowTurnBackwardIcon,
  CommandIcon,
  DashboardSquare01Icon,
  File01Icon,
  Folder01Icon,
  LayoutTopIcon,
  Menu01Icon,
  NotificationBubbleIcon,
  PackageIcon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navGroups = [
  {
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />,
      },
      {
        title: "Products",
        url: "/dashboard/products",
        icon: <HugeiconsIcon icon={PackageIcon} strokeWidth={2} />,
      },
      {
        title: "Collections",
        url: "/dashboard/collections",
        icon: <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} />,
      },
      {
        title: "Orders",
        url: "/dashboard/orders",
        icon: <HugeiconsIcon icon={ShoppingBag02Icon} strokeWidth={2} />,
      },
    ],
  },
  {
    label: "Website",
    items: [
      {
        title: "Pages",
        url: "/dashboard/pages",
        icon: <HugeiconsIcon icon={File01Icon} strokeWidth={2} />,
      },
      {
        title: "Popups",
        url: "/dashboard/popups",
        icon: <HugeiconsIcon icon={LayoutTopIcon} strokeWidth={2} />,
      },
      {
        title: "Banners",
        url: "/dashboard/banners",
        icon: <HugeiconsIcon icon={NotificationBubbleIcon} strokeWidth={2} />,
      },
      {
        title: "Menus",
        url: "/dashboard/menus",
        icon: <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />,
      },
    ],
  },
  {
    label: "Contacts",
    items: [
      {
        title: "Return Requests",
        url: "/dashboard/return-requests",
        icon: <HugeiconsIcon icon={ArrowTurnBackwardIcon} strokeWidth={2} />,
      },
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={
                <a
                  aria-label="Couvz"
                  className="font-heading text-3xl! font-bold tracking-tight"
                  href="/"
                >
                  Couvz
                </a>
              }
            >
              <HugeiconsIcon
                className="size-5!"
                icon={CommandIcon}
                strokeWidth={2}
              />
              <span className="text-base font-semibold">Acme Inc.</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={navGroups} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
