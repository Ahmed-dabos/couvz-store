"use client";

import { Suspense } from "react";
import { SearchFilter } from "@/components/dashboard/filters/search-filter";

export function ProductsControls() {
  return (
    <div className="w-full py-4">
      <div className="flex w-full items-center gap-4">
        <Suspense>
          <SearchFilter
            className="w-full sm:w-full"
            isServer
            placeholder="Search products by name…"
          />
        </Suspense>
      </div>
    </div>
  );
}
