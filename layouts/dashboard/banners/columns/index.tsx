"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import type { PlatformBanner } from "@/db/types/models.types";
import { cn } from "@/lib/utils";
import { TableActions } from "../banners.clients";

export const columns: ColumnDef<PlatformBanner>[] = [
  {
    accessorKey: "content",
    header: "Content",
    cell: ({ row }) => (
      <p
        className="text-sm text-foreground line-clamp-1 overflow-hidden max-w-xs"
        title={row.original.content}
      >
        {row.original.content}
      </p>
    ),
    enableSorting: false,
  },

  {
    accessorKey: "createdAt",
    header: () => <span className="text-center w-full block">Created at</span>,
    cell: ({ row }) => (
      <p className="text-sm text-muted-foreground text-center">
        {format(new Date(row.original.createdAt), "dd/MM/yyyy")}
      </p>
    ),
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
            {isActive ? "Active" : "Inactive"}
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
        <TableActions banner={row.original} />
      </div>
    ),
    enableSorting: false,
  },
];
