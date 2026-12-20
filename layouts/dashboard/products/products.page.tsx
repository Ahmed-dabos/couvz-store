import { PackageIcon, PlusSignCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductsControls } from "./products.client";
import { ProductsList } from "./products-list";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  return (
    <>
      <DashboardHeader
        icon={<HugeiconsIcon icon={PackageIcon} strokeWidth={2} />}
        title="Products"
      >
        <Link href="/dashboard/products/new">
          <Button className="h-10">
            <HugeiconsIcon icon={PlusSignCircleIcon} strokeWidth={2} /> Add
            product
          </Button>
        </Link>
      </DashboardHeader>
      <ProductsControls />
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

export function ProductsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-7 flex flex-col gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          className="flex gap-4 rounded-xl border bg-white p-4"
          key={index.toString()}
        >
          <Skeleton className="size-36 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-2">
              <Skeleton className="size-9 rounded-md" />
              <Skeleton className="size-9 rounded-md" />
              <Skeleton className="size-9 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
