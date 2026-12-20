import { SearchFilter } from "@/components/dashboard/filters/search-filter";
import { DataTable } from "@/components/data-table/data-table";
import type { SearchParams } from "@/types";
import { getBanners } from "./banners.server";
import { columns } from "./columns";

export async function BannersTable({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const _searchParams = await searchParams;
  const page = Number(_searchParams?.page) || 1;
  const q = _searchParams?.q || "";
  const limit = 20;

  const { data, error, count } = await getBanners({ page, limit, q });

  if (error || !data) {
    return (
      <p className="text-center text-foreground py-8">
        Failed to load banners. Please try again later.
      </p>
    );
  }

  return (
    <DataTable
      columns={columns}
      count={count || 0}
      data={data}
      ITEMS_PER_PAGE={limit}
      page={page}
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center flex-wrap gap-2">
          <SearchFilter placeholder="Search banners..." />
        </div>
      </div>
    </DataTable>
  );
}
