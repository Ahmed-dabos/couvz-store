import { Building01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Pagination } from "@/components/shared/pagination";
import { ProductCard } from "./product-card/product-card";
import { getProducts } from "./products.server";

export async function ProductsList({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const _searchParams = await searchParams;
  const page = Number(_searchParams?.page) || 1;
  const search = _searchParams?.q || "";
  const limit = 12;

  const { data, total } = await getProducts(page, search, limit);

  if (data.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <HugeiconsIcon
            className="size-8 text-primary"
            icon={Building01Icon}
            strokeWidth={2}
          />
          <p className="text-gray-500 text-sm">No products found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <Pagination
        currentPage={page}
        pageSize={limit}
        totalItems={total}
        totalPages={Math.ceil(total / limit)}
      />
    </div>
  );
}
