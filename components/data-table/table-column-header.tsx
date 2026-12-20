"use client";

import {
  SortByDown01Icon,
  SortByUp01Icon,
  Sorting05Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/utils";

function SortIcon({ isAsc, isDesc }: { isAsc: boolean; isDesc: boolean }) {
  if (isDesc)
    return <HugeiconsIcon className="ml-2 h-4 w-4" icon={SortByDown01Icon} />;
  if (isAsc)
    return <HugeiconsIcon className="ml-2 h-4 w-4" icon={SortByUp01Icon} />;
  return <HugeiconsIcon className="ml-2 h-4 w-4" icon={Sorting05Icon} />;
}

interface Props {
  title: string;
  sortKey?: string;
  className?: string;
  isServer?: boolean;
}

export function TableColumnHeader({
  title,
  sortKey,
  className,
  isServer = true,
}: Props) {
  const { getParam, setParams } = useUrlParams();
  const currentSort = getParam("sort");
  const currentOrder = getParam("order");

  const isSorted = sortKey ? currentSort === sortKey : false;
  const isAsc = isSorted && currentOrder === "asc";
  const isDesc = isSorted && currentOrder === "desc";

  const toggleSort = useCallback(() => {
    if (!sortKey) return;

    if (isDesc) {
      setParams({ sort: "", order: "" }, { isServer });
    } else if (isAsc) {
      setParams({ sort: sortKey, order: "desc" }, { isServer });
    } else {
      setParams({ sort: sortKey, order: "asc" }, { isServer });
    }
  }, [setParams, sortKey, isAsc, isDesc]);

  return (
    <div className={cn("", className)}>
      {sortKey ? (
        <Button
          className="h-auto text-md font-medium hover:bg-transparent "
          onClick={toggleSort}
          size="sm"
          variant="ghost"
        >
          <span className="capitalize">{title}</span>
          <SortIcon isAsc={isAsc} isDesc={isDesc} />
        </Button>
      ) : (
        <span
          className={cn(
            buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "h-auto text-md font-medium hover:bg-transparent",
            })
          )}
        >
          {title}
        </span>
      )}
    </div>
  );
}
