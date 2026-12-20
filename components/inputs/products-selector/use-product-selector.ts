"use client";

import { useEffect, useState } from "react";

export type ProductSelectorOptions = {
  triggerPlaceholder?: string;
  selectAll?: boolean;
  selectVisible?: boolean;
  showSelectedProducts?: boolean;
  showProductsList?: boolean;
  maxQuantity?: number;
};

export function useProductSelector({
  initialProduct = [],
  onChange,
  options,
}: {
  initialProduct?: string[];
  onChange: (value: string[]) => void;
  options?: ProductSelectorOptions;
}) {
  const [selectedProductIds, setSelectedProductIds] =
    useState<string[]>(initialProduct);

  useEffect(() => {
    setSelectedProductIds(initialProduct);
  }, [initialProduct]);

  const handleAddProducts = (productIds: string[]) => {
    setSelectedProductIds(productIds);
    onChange(productIds);
  };

  const handleRemoveProduct = (productId: string) => {
    const newSelectedIds = selectedProductIds.filter((id) => id !== productId);
    setSelectedProductIds(newSelectedIds);
    onChange(newSelectedIds);
  };

  return {
    selectedProductIds,
    handleAddProducts,
    handleRemoveProduct,
    options,
  };
}
