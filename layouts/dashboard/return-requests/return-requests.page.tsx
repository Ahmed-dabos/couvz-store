import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import type { SearchParams } from "@/types";
import { ReturnRequestsControls } from "./return-requests.client";
import {
  ReturnRequestsList,
  ReturnRequestsListSkeleton,
} from "./return-requests-list";

export default function ReturnRequestsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <DashboardHeader
        icon={<HugeiconsIcon icon={ArrowLeft02Icon} strokeWidth={2} />}
        title="Return Requests"
      />
      <ReturnRequestsControls />
      <Suspense fallback={<ReturnRequestsListSkeleton />}>
        <ReturnRequestsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
