"use client";

import { ShoppingCart01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToCartAction } from "@/actions/cart.actions";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useProductVariantContext } from "../product-variant-context";

interface BuyNowButtonProps {
  quantity: number;
}

export function BuyNowButton({ quantity }: BuyNowButtonProps) {
  const { product, selectedVariant } = useProductVariantContext();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const maxQuantity = selectedVariant?.stock || product.stock || 0;
  const isOutOfStock = !selectedVariant?.isAvailable && maxQuantity <= 0;

  const handleBuyNow = async () => {
    if (isOutOfStock) return;

    setIsLoading(true);
    try {
      await addToCartAction({
        productId: product.id,
        quantity,
        variants: [selectedVariant?.id || ""],
      });
      router.push("/checkout");
    } catch {
      setIsLoading(false);
    }
  };

  if (isOutOfStock) return null;

  return (
    <Button
      aria-label="Buy now"
      className="w-full h-12 rounded-xl text-sm cursor-pointer"
      disabled={isLoading}
      onClick={handleBuyNow}
    >
      {isLoading ? (
        <Spinner />
      ) : (
        <div className="flex items-center gap-2">
          Buy Now
          <HugeiconsIcon
            className="size-5"
            icon={ShoppingCart01Icon}
            strokeWidth={2}
          />
        </div>
      )}
    </Button>
  );
}
