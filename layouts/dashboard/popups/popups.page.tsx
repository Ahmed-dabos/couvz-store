import { LayoutTopIcon, PlusSignCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { Button } from "@/components/ui/button";
import type { SearchParams } from "@/types";
import { PopupsTable } from "./popups.chunks";
import { PopupsFormWrapper } from "./popups.client";
import { getSinglePopup } from "./popups.server";

export async function PopupsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-4">
      <DashboardHeader
        icon={<HugeiconsIcon icon={LayoutTopIcon} strokeWidth={2} />}
        title="Platform Popups"
      >
        <Button render={<Link href="/dashboard/popups/new" />}>
          <HugeiconsIcon icon={PlusSignCircleIcon} strokeWidth={2} />
          Add Popup
        </Button>
      </DashboardHeader>

      <Suspense fallback={<DataTableSkeleton />}>
        <PopupsTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

export async function NewPopupPage() {
  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          {
            href: "/popups",
            label: "Popups",
          },
          {
            label: "Add Popup",
          },
        ]}
      />
      <div className="p-4 lg:px-10">
        <PopupsFormWrapper />
      </div>
    </>
  );
}

export async function EditPopupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: popup, error, success } = await getSinglePopup(id);

  if (error || !success || !popup) {
    notFound();
  }

  return (
    <>
      <DashboardHeader title="Edit Popup" />
      <div className="p-4 lg:px-10">
        <PopupsFormWrapper initialData={popup} />
      </div>
    </>
  );
}
