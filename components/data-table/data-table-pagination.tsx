"use client";

import {
  ArrowLeftDoubleIcon,
  ArrowLeftIcon,
  ArrowRightDoubleIcon,
  ArrowRightIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Table } from "@tanstack/react-table";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  totalItems?: number;
  itemsPerPage?: number;
  pageSizeOptions?: number[];
}

export function DataTablePagination<TData>({
  table,
  totalItems,
  itemsPerPage: propItemsPerPage,
  pageSizeOptions = [10, 20, 30, 40, 50],
}: DataTablePaginationProps<TData>) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const itemsPerPage =
    propItemsPerPage || Number(searchParams.get("itemsPerPage")) || 10;
  const totalPages = totalItems
    ? Math.ceil(totalItems / itemsPerPage)
    : table.getPageCount();

  const createQueryString = (
    params: Record<string, string | number | null>
  ) => {
    const newSearchParams = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(params)) {
      if (value === null) {
        newSearchParams.delete(key);
      } else {
        newSearchParams.set(key, String(value));
      }
    }
    return newSearchParams.toString();
  };

  const goToPage = (newPage: number) => {
    router.push(`?${createQueryString({ page: newPage })}`);
  };

  const changeItemsPerPage = (newItemsPerPage: number) => {
    router.push(
      `?${createQueryString({ page: 1, itemsPerPage: newItemsPerPage })}`
    );
  };

  return (
    <div className="flex items-center justify-between px-7 mt-7 flex-wrap gap-2">
      <div className="flex-1 text-sm text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {totalItems || table.getFilteredRowModel().rows.length} row(s) selected.
      </div>
      <div className="flex items-center space-x-6 lg:space-x-8">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">Rows per page</p>
          <Select
            onValueChange={(value) => changeItemsPerPage(Number(value))}
            value={`${itemsPerPage}`}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={itemsPerPage} />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptions.map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-[100px] items-center justify-center text-sm font-medium">
          Page {page} of {totalPages}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            className="hidden h-8 w-8 p-0 lg:flex"
            disabled={page === 1}
            onClick={() => goToPage(1)}
            variant="outline"
          >
            <span className="sr-only">Go to first page</span>
            <HugeiconsIcon icon={ArrowLeftDoubleIcon} />
          </Button>
          <Button
            className="h-8 w-8 p-0"
            disabled={page === 1}
            onClick={() => goToPage(page - 1)}
            variant="outline"
          >
            <span className="sr-only">Go to previous page</span>
            <HugeiconsIcon icon={ArrowLeftIcon} />
          </Button>
          <Button
            className="h-8 w-8 p-0"
            disabled={page === totalPages}
            onClick={() => goToPage(page + 1)}
            variant="outline"
          >
            <span className="sr-only">Go to next page</span>
            <HugeiconsIcon icon={ArrowRightIcon} />
          </Button>
          <Button
            className="hidden h-8 w-8 p-0 lg:flex"
            disabled={page === totalPages}
            onClick={() => goToPage(totalPages)}
            variant="outline"
          >
            <span className="sr-only">Go to last page</span>
            <HugeiconsIcon icon={ArrowRightDoubleIcon} />
          </Button>
        </div>
      </div>
    </div>
  );
}
