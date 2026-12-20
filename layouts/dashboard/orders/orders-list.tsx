import { ShoppingBag02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { PriceFormatter } from "@/components/price-formatter";
import { Pagination } from "@/components/shared/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import type { SearchParams } from "@/types";
import { FulfillmentStatusBadge } from "./components/fulfillment-status-badge";
import { OrderStatusBadge } from "./components/order-status-badge";
import { getOrders } from "./orders.server";

export async function OrdersList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const _searchParams = await searchParams;
  const page = Number(_searchParams?.page) || 1;
  const search = _searchParams?.q || "";
  const limit = 20;

  const statusFilter = _searchParams?.["filters[status]"];
  const fulfillmentFilter = _searchParams?.["filters[fulfillmentStatus]"];

  const { data, total } = await getOrders(page, search, limit, {
    status: statusFilter ? statusFilter.split(",").filter(Boolean) : undefined,
    fulfillmentStatus: fulfillmentFilter
      ? fulfillmentFilter.split(",").filter(Boolean)
      : undefined,
  });

  if (data.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <HugeiconsIcon
            className="size-8 text-primary"
            icon={ShoppingBag02Icon}
            strokeWidth={2}
          />
          <p className="text-gray-500 text-sm">No orders found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="rounded-xl border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-neutral-50">
              <TableHead className="px-4">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Fulfillment</TableHead>
              <TableHead className="text-end px-4">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="px-4 font-medium">
                  <Link
                    className="text-primary hover:underline font-semibold"
                    href={`/dashboard/orders/${order.id}`}
                  >
                    #{order.orderNumber}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium text-neutral-900 text-sm">
                      {order.billing
                        ? `${order.billing.firstName} ${order.billing.lastName}`
                        : (order.profile?.fullName ?? "—")}
                    </span>
                    {order.billing?.phone && (
                      <span className="text-xs text-neutral-500">
                        {order.billing.phone}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-neutral-500 text-sm">
                  {formatDate(order.createdAt)}
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell>
                  <FulfillmentStatusBadge status={order.fulfillmentStatus} />
                </TableCell>
                <TableCell className="text-end px-4 font-semibold">
                  <PriceFormatter
                    options={{ freeZeroLabel: false }}
                    price={order.total}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination
        currentPage={page}
        pageSize={limit}
        totalItems={total}
        totalPages={Math.ceil(total / limit)}
      />
    </div>
  );
}

export function OrdersListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="rounded-xl border bg-white overflow-hidden">
      <div className="h-10 border-b bg-neutral-50" />
      <div className="flex flex-col divide-y">
        {Array.from({ length: count }).map((_, i) => (
          <div className="flex items-center gap-4 px-4 py-3" key={i.toString()}>
            <div className="h-4 w-16 rounded bg-neutral-100 animate-pulse" />
            <div className="h-4 w-32 rounded bg-neutral-100 animate-pulse" />
            <div className="h-4 w-24 rounded bg-neutral-100 animate-pulse" />
            <div className="h-5 w-20 rounded-full bg-neutral-100 animate-pulse" />
            <div className="h-5 w-20 rounded-full bg-neutral-100 animate-pulse" />
            <div className="ms-auto h-4 w-16 rounded bg-neutral-100 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
