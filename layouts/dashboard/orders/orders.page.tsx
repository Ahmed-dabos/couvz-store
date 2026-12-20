import { ShoppingBag02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import type { SearchParams } from "@/types";
import { OrdersControls } from "./orders.client";
import { OrdersList, OrdersListSkeleton } from "./orders-list";
import { OrderStats, OrderStatsSkeleton } from "./orders-stats";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <DashboardHeader
        icon={<HugeiconsIcon icon={ShoppingBag02Icon} strokeWidth={2} />}
        title="Orders"
      />
      <Suspense fallback={<OrderStatsSkeleton />}>
        <OrderStats />
      </Suspense>
      <OrdersControls />
      <Suspense fallback={<OrdersListSkeleton />}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
