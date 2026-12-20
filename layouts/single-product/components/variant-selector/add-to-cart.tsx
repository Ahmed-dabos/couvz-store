"use client";

import { ShoppingBag02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";
import { useProductVariantContext } from "../product-variant-context";
import { QuantitySelector } from "./quantity-selector";

interface AddToCartButtonProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}

export function AddToCartButton({
  quantity,
  onQuantityChange,
}: AddToCartButtonProps) {
  const { product, selectedVariant } = useProductVariantContext();
  const { cart, addPhysicalToCart } = useCart();
  const [isLoading, setIsLoading] = useState(false);

  // Find existing cart item with same variant combination
  const existingCartItem = cart.find((item) => {
    // Check if product matches
    if (item.productId !== product.id) return false;

    const itemVariantIds = item.variants?.map((v) => v.variantId) || [];

    // If no variant selected, look for item with no variants
    if (!selectedVariant) {
      return itemVariantIds.length === 0;
    }

    // Since this component (AddToCartButton) handles adding a single selected variant configuration at a time
    // We check if the cart item has exactly this one variant
    return (
      itemVariantIds.length === 1 && itemVariantIds[0] === selectedVariant.id
    );
  });

  const maxQuantity = selectedVariant?.stock || product.stock || 0;
  const isOutOfStock = !selectedVariant?.isAvailable && maxQuantity <= 0;
  const existingQuantity = existingCartItem?.quantity || 0;
  const canAddMore = existingQuantity + quantity <= maxQuantity;
  const remainingStock = maxQuantity - existingQuantity;

  const handleAddToCart = async () => {
    if (isOutOfStock || !canAddMore) return;

    setIsLoading(true);
    try {
      await addPhysicalToCart({
        item: product,
        quantity,
        variants: [selectedVariant?.id || ""],
      });
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonText = () => {
    if (isOutOfStock) return "Sold out";
    if (!canAddMore) return "Maximum reached";
    return "Add to cart";
  };

  const getButtonVariant = () => {
    if (isOutOfStock || !canAddMore) return "outline";
    return "default";
  };

  // const { currentPrice, originalPrice, hasDiscount, discountPercentage } =
  //   getVariantPricing(product, selectedVariant);

  return (
    <div className="space-y-4">
      {/* Quantity Selector */}
      {!isOutOfStock && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Quantity:
          </span>
          <QuantitySelector
            className="w-32"
            disabled={false}
            maxQuantity={remainingStock}
            onQuantityChange={onQuantityChange}
            quantity={quantity}
          />
        </div>
      )}

      {/* Add to Cart Button */}
      <Button
        aria-label={getButtonText()}
        className={cn(
          "w-full h-12 rounded-xl text-sm border transition-all duration-200 cursor-pointer",
          canAddMore &&
            !isOutOfStock &&
            "border-primary/15 text-foreground hover:text-white bg-primary/10 hover:bg-primary",
          (isOutOfStock || !canAddMore) &&
            "border-gray-300 text-gray-500 cursor-not-allowed"
        )}
        disabled={isLoading || isOutOfStock || !canAddMore}
        onClick={handleAddToCart}
        variant={getButtonVariant()}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Spinner />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {getButtonText()}
            <HugeiconsIcon
              className="size-5"
              icon={ShoppingBag02Icon}
              strokeWidth={2}
            />
          </div>
        )}
      </Button>
    </div>
  );
}
