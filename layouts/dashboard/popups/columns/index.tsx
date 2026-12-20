"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import type { PlatformPopup } from "@/db/types/models.types";
import { cn } from "@/lib/utils";
import { PopupActions } from "../popups.client";

export const columns: ColumnDef<PlatformPopup>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <p
        className="text-sm text-foreground line-clamp-1 overflow-hidden"
        title={row.original.title}
      >
        {row.original.title}
      </p>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "createdAt",
    header: () => <span className="text-center w-full block">Created At</span>,
    cell: ({ row }) => (
      <p className="text-sm text-muted-foreground text-center">
        {format(new Date(row.original.createdAt), "dd/MM/yyyy")}
      </p>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "designType",
    header: () => <span className="text-center w-full block">Design</span>,
    cell: ({ row }) => (
      <p className="text-xs text-muted-foreground text-center capitalize">
        {row.original.designType.replace("_", " ")}
      </p>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "clicks",
    header: () => <span className="text-center w-full block">Clicks</span>,
    cell: ({ row }) => (
      <p className="text-sm text-foreground text-center">
        {row.original.clicks ?? 0}
      </p>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "impressions",
    header: () => <span className="text-center w-full block">Impressions</span>,
    cell: ({ row }) => (
      <p className="text-sm text-foreground text-center">
        {row.original.impressions ?? 0}
      </p>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "ctr",
    header: () => <span className="text-center w-full block">CTR</span>,
    cell: ({ row }) => {
      const impressions = row.original.impressions ?? 0;
      const clicks = row.original.clicks ?? 0;
      const ctr =
        impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : "0.00";
      return <p className="text-sm text-foreground text-center">{ctr}%</p>;
    },
    enableSorting: false,
  },
  {
    accessorKey: "status",
    header: () => <span className="text-center w-full block">Status</span>,
    cell: ({ row }) => {
      const isActive = row.original.status === "published";
      return (
        <div className="flex justify-center">
          <span
            className={cn(
              "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-normal capitalize border",
              isActive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-neutral-100 text-neutral-500 border-neutral-200"
            )}
          >
            {isActive ? "Published" : "Draft"}
          </span>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    id: "actions",
    header: () => <span className="text-center w-full block">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <PopupActions popup={row.original} />
      </div>
    ),
    enableSorting: false,
  },
];
