import Link from "next/link";
import { Pagination } from "@/components/shared/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getReturnRequests } from "@/layouts/return-request/components/return-request.server";
import { formatDate, formatLabel } from "@/lib/utils";
import type { SearchParams } from "@/types";
import { ReturnRequestStatusSelect } from "./return-requests.client";

// const STATUS_COLORS: Record<string, string> = {
//   pending: "bg-amber-50 text-amber-600 border-amber-200",
//   approved: "bg-emerald-50 text-emerald-600 border-emerald-200",
//   rejected: "bg-red-50 text-red-600 border-red-200",
//   completed: "bg-blue-50 text-blue-600 border-blue-200",
//   canceled: "bg-neutral-100 text-neutral-500 border-neutral-200",
// };

export async function ReturnRequestsList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const _searchParams = await searchParams;
  const page = Number(_searchParams?.page) || 1;
  const limit = 20;

  const statusFilter = _searchParams?.["filters[status]"];

  const { data, total } = await getReturnRequests(page, limit, {
    status: statusFilter ? statusFilter.split(",").filter(Boolean) : undefined,
  });

  if (data.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-muted-foreground">No requests found</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="rounded-xl border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-neutral-50">
              <TableHead className="px-4">Order #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((req) => (
              <TableRow key={req.id}>
                <TableCell className="px-4 font-medium">
                  {req.orderId ? (
                    <Link
                      className="text-primary hover:underline font-semibold"
                      href={`/dashboard/orders/${req.orderId}`}
                    >
                      #{req.orderNumber}
                    </Link>
                  ) : (
                    <span className="font-semibold">#{req.orderNumber}</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {req.customerName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {req.customerEmail}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
                      req.type === "return"
                        ? "bg-purple-50 text-purple-600 border-purple-200"
                        : "bg-sky-50 text-sky-600 border-sky-200"
                    }`}
                  >
                    {formatLabel(req.type)}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatLabel(req.reason)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(req.createdAt)}
                </TableCell>
                <TableCell>
                  <ReturnRequestStatusSelect
                    currentStatus={req.status}
                    id={req.id}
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

export function ReturnRequestsListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="rounded-xl border bg-white overflow-hidden">
      <div className="h-10 border-b bg-neutral-50" />
      <div className="flex flex-col divide-y">
        {Array.from({ length: count }).map((_, i) => (
          <div className="flex items-center gap-4 px-4 py-3" key={i.toString()}>
            <div className="h-4 w-12 rounded bg-neutral-100 animate-pulse" />
            <div className="h-4 w-32 rounded bg-neutral-100 animate-pulse" />
            <div className="h-5 w-16 rounded-full bg-neutral-100 animate-pulse" />
            <div className="h-4 w-24 rounded bg-neutral-100 animate-pulse" />
            <div className="h-4 w-20 rounded bg-neutral-100 animate-pulse" />
            <div className="h-7 w-24 rounded bg-neutral-100 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
