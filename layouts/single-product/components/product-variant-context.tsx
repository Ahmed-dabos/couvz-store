"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { SingleProduct } from "@/db/types/models.types";
import {
  type UseProductVariantsReturn,
  useProductVariants,
} from "@/hooks/use-product-variants";

type ProductVariantContextValue = UseProductVariantsReturn & {
  product: SingleProduct;
};

const ProductVariantContext = createContext<ProductVariantContextValue | null>(
  null
);

export function ProductVariantProvider({
  product,
  children,
}: {
  product: SingleProduct;
  children: ReactNode;
}) {
  const variantState = useProductVariants(product);
  const value: ProductVariantContextValue = { ...variantState, product };
  return (
    <ProductVariantContext.Provider value={value}>
      {children}
    </ProductVariantContext.Provider>
  );
}

export function useProductVariantContext(): ProductVariantContextValue {
  const ctx = useContext(ProductVariantContext);
  if (!ctx) {
    throw new Error(
      "useProductVariantContext must be used within ProductVariantProvider"
    );
  }
  return ctx;
}
