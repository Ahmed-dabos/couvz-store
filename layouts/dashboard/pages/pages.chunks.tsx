import { Pagination } from "@/components/shared/pagination";
import type { SearchParams } from "@/types";
import { PagesCard } from "./pages.client";
import { getPages } from "./pages.server";

export async function PagesList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const _searchParams = await searchParams;
  const q = _searchParams.q || "";
  const currentPage = Number(_searchParams.page) || 1;
  const limit = 16;
  const tab = _searchParams.tab || "all";

  const pages = await getPages({
    q,
    currentPage,
    itemsPerPage: limit,
    tab,
  });

  if (!pages.data) {
    return <div>No pages found</div>;
  }
  return (
    <div className="flex flex-col gap-3 w-full h-full">
      <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-2 3xl:grid-cols-3 gap-4">
        {pages.data.map((page) => (
          <PagesCard key={page.id} page={page} />
        ))}
      </div>
      <div className="mt-5">
        <Pagination
          currentPage={currentPage}
          pageSize={limit}
          totalItems={pages.count || 0}
          totalPages={Math.ceil(pages.count / limit)}
        />
      </div>
    </div>
  );
}
