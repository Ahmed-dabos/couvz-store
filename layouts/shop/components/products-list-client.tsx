"use client";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton";
import type { Product } from "@/db/types/models.types";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { ProductCard } from "@/layouts/products/product-card/product-card";
import { getProducts } from "../shop.server";

const PAGE_SIZE = 10;

interface ProductsListProps {
  initialProducts: Product[];
  totalCount: number;
}

export function ProductsListClient({
  initialProducts,
  totalCount,
}: ProductsListProps) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["products"],
      queryFn: async ({ pageParam }) => {
        const result = await getProducts({
          page: pageParam,
          limit: PAGE_SIZE,
        });
        return result;
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage, allPages) => {
        const loadedCount = allPages.length * PAGE_SIZE;
        return loadedCount < lastPage.count ? allPages.length + 1 : undefined;
      },
      initialData: {
        pages: [{ data: initialProducts, count: totalCount }],
        pageParams: [1],
      },
      staleTime: 0,
      refetchOnMount: false,
    });

  const allProducts = data?.pages.flatMap((page) => page.data) ?? [];

  const loaderRef = useIntersectionObserver({
    onIntersect: fetchNextPage,
    enabled: hasNextPage && !isFetchingNextPage,
    rootMargin: "100px",
  });

  return (
    <div className="space-y-6 py-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {allProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Loader / Intersection trigger */}
      <div className="flex justify-center py-6" ref={loaderRef}>
        {isFetchingNextPage && <ProductsSkeleton length={5} />}
        {!hasNextPage && allProducts.length > 0 && (
          <span className="text-muted-foreground text-sm">
            No more products to load
          </span>
        )}
      </div>
    </div>
  );
}
