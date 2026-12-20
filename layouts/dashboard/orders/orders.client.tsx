"use client";

import { Suspense } from "react";
import { FacetedFilter } from "@/components/dashboard/filters/faceted-filter";
import { SearchFilter } from "@/components/dashboard/filters/search-filter";
import { FULFILLMENT_STATUSES, ORDER_STATUSES } from "@/db/constants";
import { formatLabel } from "@/lib/utils";

const orderStatusOptions = ORDER_STATUSES.map((s) => ({
  label: formatLabel(s),
  value: s,
}));

const fulfillmentStatusOptions = FULFILLMENT_STATUSES.map((s) => ({
  label: formatLabel(s),
  value: s,
}));

export function OrdersControls() {
  return (
    <div className="w-full py-4">
      <div className="flex w-full flex-wrap items-center gap-2">
        <Suspense>
          <SearchFilter
            className="w-full sm:w-72"
            isServer
            placeholder="Search by order number…"
          />
        </Suspense>
        <Suspense>
          <FacetedFilter
            field="status"
            options={orderStatusOptions}
            placeholder="Order Status"
          />
        </Suspense>
        <Suspense>
          <FacetedFilter
            field="fulfillmentStatus"
            options={fulfillmentStatusOptions}
            placeholder="Fulfillment"
          />
        </Suspense>
      </div>
    </div>
  );
}
