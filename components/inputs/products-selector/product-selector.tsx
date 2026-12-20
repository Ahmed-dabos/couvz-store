"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { DialogWrapper } from "@/components/wrappers/dialog-wrapper";
import { cn, formatDate, getPublicUrl } from "@/lib/utils";
import { fetchProductsByIds } from "./product-selector.server";
import { useProductBrowserDialog } from "./use-product-browser-dialog";
import {
  type ProductSelectorOptions,
  useProductSelector,
} from "./use-product-selector";

export function ProductSelector({
  initialProduct = [],
  onChange,
  trigger,
  options,
}: {
  initialProduct?: string[];
  onChange: (value: string[]) => void;
  trigger?: React.ReactElement;
  options?: ProductSelectorOptions;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const resolvedOptions: ProductSelectorOptions = {
    selectAll: true,
    selectVisible: true,
    showSelectedProducts: true,
    showProductsList: true,
    ...options,
  };
  const { selectedProductIds, handleAddProducts, handleRemoveProduct } =
    useProductSelector({ initialProduct, onChange, options: resolvedOptions });

  return (
    <div className="space-y-4">
      <DialogWrapper
        onOpenChange={setIsDialogOpen}
        open={isDialogOpen}
        title="Browse products"
        trigger={
          trigger ?? (
            <Button
              className="flex items-center gap-2 bg-transparent"
              variant="outline"
            >
              {resolvedOptions.triggerPlaceholder ?? "Browse products"}
            </Button>
          )
        }
      >
        <ProductBrowserDialog
          onAddProducts={handleAddProducts}
          onClose={() => setIsDialogOpen(false)}
          options={resolvedOptions}
          selectedProductIds={selectedProductIds}
        />
      </DialogWrapper>

      {resolvedOptions.showProductsList && (
        <SelectedProductsList
          onRemoveProduct={handleRemoveProduct}
          selectedProductIds={selectedProductIds}
        />
      )}
    </div>
  );
}

function ProductBrowserDialog({
  onAddProducts,
  selectedProductIds,
  onClose,
  options,
}: {
  onAddProducts: (productIds: string[]) => void;
  selectedProductIds: string[];
  onClose: () => void;
  options: ProductSelectorOptions;
}) {
  const showSelectedProducts = options.showSelectedProducts ?? true;
  const effectiveSelectedProductIds = showSelectedProducts
    ? selectedProductIds
    : [];
  const {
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
  } = useProductBrowserDialog({
    onAddProducts,
    selectedProductIds: effectiveSelectedProductIds,
    onClose,
  });

  const enableSelectVisible = options.selectVisible ?? true;
  const enableSelectAllProducts = options.selectAll ?? true;

  const showBulkSelectionRow =
    allProducts.length > 0 && (enableSelectVisible || enableSelectAllProducts);

  return (
    <div className="flex flex-col h-full max-h-[70vh]">
      <div className="mb-4 shrink-0">
        <Input
          className="h-10"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          type="search"
          value={search}
        />
      </div>

      {showBulkSelectionRow && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 py-2 px-3 mb-2 rounded-lg bg-muted/30 shrink-0">
          {enableSelectVisible && (
            <label className="flex items-center gap-3 cursor-pointer">
              <Checkbox
                checked={allVisibleSelected}
                className="shrink-0"
                onCheckedChange={(checked) =>
                  handleSelectVisible(checked as boolean)
                }
              />
              <span className="text-sm font-medium text-foreground">
                Select all ({visibleIds.length} visible)
              </span>
            </label>
          )}
          {enableSelectAllProducts && (
            <label className="flex items-center gap-3 cursor-pointer">
              {isSelectingAllProducts ? (
                <Spinner className="size-4 shrink-0" />
              ) : (
                <Checkbox
                  checked={allProductsSelected}
                  className="shrink-0"
                  disabled={isSelectingAllProducts}
                  onCheckedChange={(checked) =>
                    handleSelectAllProducts(checked as boolean)
                  }
                />
              )}
              <span className="text-sm font-medium text-foreground">
                Select all products
              </span>
            </label>
          )}
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto pr-2 -mr-2"
        style={{ maxHeight: "calc(70vh - 220px)" }}
      >
        {isLoading && allProducts.length === 0 ? (
          <div className="py-8 space-y-2 text-center">
            <Spinner className="mx-auto" />
            <p className="text-sm text-muted-foreground">Loading products…</p>
          </div>
        ) : (
          <div className="space-y-1">
            {allProducts
              .filter(
                (product) =>
                  showSelectedProducts ||
                  !selectedProductIds.includes(product.id)
              )
              .map((product) => {
                const isAlreadySelected = isProductAlreadySelected(product.id);
                const isChecked = isProductChecked(product.id);
                const isTempRemoved = isProductTempRemoved(product.id);
                const checkboxId = `product-${product.id}`;
                const images = Array.isArray(product.images)
                  ? (product.images as string[])
                  : [];

                return (
                  <label
                    className={cn(
                      "flex items-center gap-4 p-3 border-b transition-all cursor-pointer hover:bg-gray-50",
                      isChecked && "bg-primary/10",
                      isTempRemoved && "bg-destructive/10"
                    )}
                    htmlFor={checkboxId}
                    key={product.id}
                  >
                    <Checkbox
                      checked={isChecked}
                      className="shrink-0"
                      id={checkboxId}
                      onCheckedChange={(checked) =>
                        handleProductSelection(product.id, checked as boolean)
                      }
                    />

                    <div className="relative size-10 shrink-0">
                      {images[0] ? (
                        <Image
                          alt={product.name}
                          className="object-cover rounded-md"
                          fill
                          src={getPublicUrl(images[0], "studio")}
                        />
                      ) : (
                        <div className="size-10 rounded-md bg-neutral-100" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate text-sm">
                        {product.name}
                      </h3>
                      {showSelectedProducts && (
                        <>
                          {isAlreadySelected && !isTempRemoved && (
                            <p className="text-xs text-primary">
                              Currently selected
                            </p>
                          )}
                          {isTempRemoved && (
                            <p className="text-xs text-destructive">
                              Will be removed
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </label>
                );
              })}

            {hasNextPage && (
              <div className="flex justify-center py-4">
                <Button
                  className="min-w-32"
                  disabled={isFetchingNextPage}
                  onClick={handleLoadMore}
                  variant="outline"
                >
                  {isFetchingNextPage ? (
                    <>
                      <Spinner className="size-4" /> Loading…
                    </>
                  ) : (
                    "Load more"
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t shrink-0">
        <span className="text-sm text-muted-foreground">
          {tempSelectedIds.length > 0 || tempRemovedIds.length > 0 ? (
            <>
              {tempSelectedIds.length > 0 &&
                `+${tempSelectedIds.length} to add`}
              {tempSelectedIds.length > 0 && tempRemovedIds.length > 0 && ", "}
              {tempRemovedIds.length > 0 &&
                `-${tempRemovedIds.length} to remove`}
            </>
          ) : (
            "No changes"
          )}
        </span>
        <div className="flex gap-2">
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
          <Button
            disabled={
              tempSelectedIds.length === 0 && tempRemovedIds.length === 0
            }
            onClick={handleAddSelected}
          >
            Update selection
          </Button>
        </div>
      </div>
    </div>
  );
}

function SelectedProductsList({
  selectedProductIds,
  onRemoveProduct,
}: {
  selectedProductIds: string[];
  onRemoveProduct: (productId: string) => void;
}) {
  const { data: selectedProducts, isLoading } = useQuery({
    queryKey: ["selectedProducts", selectedProductIds],
    queryFn: () => fetchProductsByIds(selectedProductIds),
    enabled: selectedProductIds.length > 0,
  });

  if (selectedProductIds.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No products selected.
          <br />
          Browse and add products above.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white">
      <div className="px-6 py-4 border-b">
        <h3 className="font-medium text-foreground">
          Selected products ({selectedProductIds.length})
        </h3>
      </div>

      <div className="divide-y">
        {selectedProducts?.map((product) => {
          const images = Array.isArray(product.images)
            ? (product.images as string[])
            : [];
          return (
            <div className="flex items-center gap-4 p-4" key={product.id}>
              <div className="relative w-12 h-12 shrink-0">
                {images[0] ? (
                  <Image
                    alt={product.name}
                    className="object-cover rounded-md"
                    fill
                    src={getPublicUrl(images[0], "studio")}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-md bg-neutral-100" />
                )}
              </div>

              <div className="flex-1">
                <h4 className="font-medium text-foreground">{product.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {formatDate(product.createdAt)}
                </p>
              </div>

              <Button
                className="shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => onRemoveProduct(product.id)}
                size="icon"
                variant="ghost"
              >
                ×
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
