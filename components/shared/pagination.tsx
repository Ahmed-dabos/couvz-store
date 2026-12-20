"use client";

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useUrlParams } from "@/hooks/use-url-params";

type PageItem =
  | { kind: "page"; page: number }
  | { kind: "ellipsis"; id: "before" | "after" };

interface PaginationProps {
  currentPage: number;
  /** Items per page — used for the "Showing X–Y of Z" line. */
  pageSize?: number;
  totalItems: number;
  totalPages: number;
}

function buildPageItems(totalPages: number, currentPage: number): PageItem[] {
  const items: PageItem[] = [];
  const maxPagesToShow = 5;

  if (totalPages <= maxPagesToShow) {
    for (let i = 1; i <= totalPages; i++) {
      items.push({ kind: "page", page: i });
    }
    return items;
  }

  items.push({ kind: "page", page: 1 });

  if (currentPage > 3) {
    items.push({ kind: "ellipsis", id: "before" });
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    items.push({ kind: "page", page: i });
  }

  if (currentPage < totalPages - 2) {
    items.push({ kind: "ellipsis", id: "after" });
  }

  items.push({ kind: "page", page: totalPages });

  return items;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 10,
}: PaginationProps) {
  const { setParam } = useUrlParams();
  const [isPending, startTransition] = useTransition();

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;

    startTransition(() => {
      setParam("page", newPage.toString(), { isServer: true });
    });
  };

  if (totalPages <= 1) return null;

  const pageItems = buildPageItems(totalPages, currentPage);
  const from = totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const to = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="mt-6 flex flex-col-reverse items-center justify-center gap-3 px-4">
      <div className="text-xs text-gray-600">
        Showing {from} to {to} of {totalItems} results
      </div>

      <div className="flex items-center gap-2">
        <Button
          className="h-9 w-9 p-0"
          disabled={currentPage === 1 || isPending}
          onClick={() => handlePageChange(currentPage - 1)}
          size="sm"
          variant="outline"
        >
          <HugeiconsIcon
            className="h-4 w-4"
            icon={ArrowLeft01Icon}
            strokeWidth={2}
          />
        </Button>

        {pageItems.map((item) =>
          item.kind === "ellipsis" ? (
            <span
              aria-hidden
              className="px-2 text-gray-400"
              key={`ellipsis-${item.id}`}
            >
              ...
            </span>
          ) : (
            <Button
              className="h-9 w-9 p-0"
              disabled={isPending}
              key={item.page}
              onClick={() => handlePageChange(item.page)}
              size="sm"
              variant={item.page === currentPage ? "default" : "outline"}
            >
              {item.page}
            </Button>
          )
        )}

        <Button
          className="h-9 w-9 p-0"
          disabled={currentPage === totalPages || isPending}
          onClick={() => handlePageChange(currentPage + 1)}
          size="sm"
          variant="outline"
        >
          <HugeiconsIcon
            className="h-4 w-4"
            icon={ArrowRight01Icon}
            strokeWidth={2}
          />
        </Button>
      </div>
    </div>
  );
}
