"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import {
  fetchAllProductIds,
  fetchFilteredProducts,
} from "./product-selector.server";

const ITEMS_PER_PAGE = 20;

export function useProductBrowserDialog({
  onAddProducts,
  selectedProductIds,
  onClose,
}: {
  onAddProducts: (productIds: string[]) => void;
  selectedProductIds: string[];
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [tempSelectedIds, setTempSelectedIds] = useState<string[]>([]);
  const [tempRemovedIds, setTempRemovedIds] = useState<string[]>([]);
  const [allProductIdsFromStore, setAllProductIdsFromStore] = useState<
    string[]
  >([]);
  const [isSelectingAllProducts, setIsSelectingAllProducts] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setTempSelectedIds([]);
    setTempRemovedIds([]);
    setAllProductIdsFromStore([]);
  }, []);

  const infiniteQuery = useInfiniteQuery({
    queryKey: ["products-infinite", debouncedSearch],
    queryFn: ({ pageParam = 1 }) =>
      fetchFilteredProducts({
        search: debouncedSearch,
        page: pageParam as number,
        limit: ITEMS_PER_PAGE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const nextPage = allPages.length + 1;
      return lastPage.length === ITEMS_PER_PAGE ? nextPage : undefined;
    },
  });

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    infiniteQuery;

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  };

  const handleProductSelection = (productId: string, checked: boolean) => {
    const isAlreadySelected = selectedProductIds.includes(productId);

    if (isAlreadySelected) {
      if (checked) {
        setTempRemovedIds((prev) => prev.filter((id) => id !== productId));
      } else {
        setTempRemovedIds((prev) => [...prev, productId]);
      }
    } else if (checked) {
      setTempSelectedIds((prev) => [...prev, productId]);
    } else {
      setTempSelectedIds((prev) => prev.filter((id) => id !== productId));
    }
  };

  const handleAddSelected = () => {
    const finalSelection = [
      ...selectedProductIds.filter((id) => !tempRemovedIds.includes(id)),
      ...tempSelectedIds,
    ];
    onAddProducts([...new Set(finalSelection)]);
    setTempSelectedIds([]);
    setTempRemovedIds([]);
    onClose();
  };

  const isProductAlreadySelected = (productId: string) =>
    selectedProductIds.includes(productId);
  const isProductTempSelected = (productId: string) =>
    tempSelectedIds.includes(productId);
  const isProductTempRemoved = (productId: string) =>
    tempRemovedIds.includes(productId);

  const isProductChecked = (productId: string) => {
    if (isProductAlreadySelected(productId))
      return !isProductTempRemoved(productId);
    return isProductTempSelected(productId);
  };

  const allProducts = data?.pages.flat() || [];
  const visibleIds = allProducts.map((p) => p.id);
  const visibleCheckedCount = visibleIds.filter((id) =>
    isProductChecked(id)
  ).length;
  const allVisibleSelected =
    visibleIds.length > 0 && visibleCheckedCount === visibleIds.length;

  const handleSelectVisible = (checked: boolean) => {
    if (checked) {
      setTempRemovedIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
      setTempSelectedIds((prev) => {
        const toAdd = visibleIds.filter(
          (id) =>
            !selectedProductIds.includes(id) || tempRemovedIds.includes(id)
        );
        return [...new Set([...prev, ...toAdd])];
      });
    } else {
      setTempSelectedIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
      setTempRemovedIds((prev) => [
        ...new Set([
          ...prev,
          ...visibleIds.filter((id) => selectedProductIds.includes(id)),
        ]),
      ]);
    }
  };

  const allProductsSelected =
    allProductIdsFromStore.length > 0 &&
    allProductIdsFromStore.every((id) => isProductChecked(id));

  const handleSelectAllProducts = async (checked: boolean) => {
    if (checked) {
      setIsSelectingAllProducts(true);
      try {
        const allIds = await fetchAllProductIds();
        setAllProductIdsFromStore(allIds);
        setTempRemovedIds((prev) => prev.filter((id) => !allIds.includes(id)));
        setTempSelectedIds((prev) => [...new Set([...prev, ...allIds])]);
      } finally {
        setIsSelectingAllProducts(false);
      }
    } else {
      const toRemove = allProductIdsFromStore;
      setTempSelectedIds((prev) => prev.filter((id) => !toRemove.includes(id)));
      setTempRemovedIds((prev) => [
        ...new Set([
          ...prev,
          ...toRemove.filter((id) => selectedProductIds.includes(id)),
        ]),
      ]);
      setAllProductIdsFromStore([]);
    }
  };

  return {
    search,
    setSearch,
    tempSelectedIds,
    tempRemovedIds,
    allProducts,
    visibleIds,
    allVisibleSelected,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    handleLoadMore,
    handleProductSelection,
    handleAddSelected,
    handleSelectVisible,
    handleSelectAllProducts,
    allProductsSelected,
    isProductChecked,
    isProductAlreadySelected,
    isProductTempRemoved,
    isSelectingAllProducts,
  };
}
