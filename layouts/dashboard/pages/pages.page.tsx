import { FileXIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Separator } from "@/components/ui/separator";
import type { SearchParams } from "@/types";
import { PageForm } from "./page-form";
import { PagesList } from "./pages.chunks";
import {
  PagesControls,
  PagesControlsSkeleton,
  PagesSkeleton,
} from "./pages.client";
import { getPage } from "./pages.server";

export async function PagesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="">
      <DashboardHeader
        icon={<HugeiconsIcon icon={FileXIcon} strokeWidth={2} />}
        title="Pages"
      />
      <Suspense fallback={<PagesControlsSkeleton />}>
        <PagesControls />
      </Suspense>
      <Separator />
      <div className="my-4 w-full h-full">
        <Suspense fallback={<PagesSkeleton />}>
          <PagesList searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

export function NewPage() {
  return (
    <main className="">
      <DashboardHeader
        breadcrumbs={[
          { label: "Pages", href: "/pages" },
          { label: "Add New Page" },
        ]}
      />
      <div className="my-4">
        <PageForm />
      </div>
    </main>
  );
}

export async function PageEditPage({ id }: { id: string }) {
  const page = await getPage(id);

  if (!page) {
    return <div>Failed to get the page</div>;
  }

  return (
    <main className="">
      <DashboardHeader
        breadcrumbs={[
          { label: "Pages", href: "/dashboard/pages" },
          { label: page.name },
        ]}
      />
      <div className="my-4">
        <PageForm initData={page} />
      </div>
    </main>
  );
}
