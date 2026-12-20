import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import type { SearchParams } from "@/types";
import { BannersTable } from "./banners.chunks";
import { BannerDialog } from "./banners.clients";

export async function BannersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-4">
      <DashboardHeader title="Platform Banners">
        <BannerDialog />
      </DashboardHeader>

      <Suspense fallback={<DataTableSkeleton />}>
        <BannersTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
