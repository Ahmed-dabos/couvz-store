"use client";

import {
  Delete02Icon,
  MinusSignIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PriceFormatter } from "@/components/price-formatter";
import type { CartItem } from "@/db/types/models.types";
import { cn, getPublicUrl } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";

export function CartItemRow({
  item,
  closeCart,
  isMarketplace = false,
  className,
}: {
  item: CartItem;
  closeCart?: () => void;
  isMarketplace?: boolean;
  className?: string;
}) {
  const { removeFromCart } = useCart();

  const imagesRaw = item.product?.images;
  const coverPath =
    Array.isArray(imagesRaw) && typeof imagesRaw[0] === "string"
      ? imagesRaw[0]
      : null;

  return (
    <div
      className={cn(
        "flex items-start flex-col gap-2 border-b border-neutral-300 px-2 py-4 dark:border-neutral-700 w-full",
        className
      )}
    >
      <div className="cart-row-content flex items-center gap-2 w-full">
        {/* Remove button */}
        <button
          aria-label="Remove cart item"
          className="shrink-0 text-muted-foreground hover:text-destructive cursor-pointer"
          onClick={() => removeFromCart(item.id)}
          type="button"
        >
          <HugeiconsIcon
            className="size-5 text-primary dark:text-black"
            icon={Delete02Icon}
            strokeWidth={1.75}
          />
        </button>

        {/* Image */}
        <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-neutral-300 bg-neutral-300 dark:border-neutral-700 dark:bg-neutral-900">
          {coverPath ? (
            <Image
              alt={item.product.name}
              className="h-full w-full object-cover"
              height={64}
              src={getPublicUrl(coverPath, "studio")}
              width={64}
            />
          ) : (
            <div
              aria-hidden
              className="flex size-full items-center justify-center bg-muted text-[10px] text-muted-foreground"
            >
              —
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex min-w-0 flex-1 flex-col justify-between self-start mt-1">
          <Link
            className="group line-clamp-2"
            href={`/product/${item?.product?.slug}`}
            onClick={() => closeCart?.()}
          >
            <p className="text-sm font-medium group-hover:underline line-clamp-2">
              {item?.product?.name}
            </p>
          </Link>
          <p className="text-sm text-muted-foreground! [&_.product-price]:text-base [&_.product-old-price]:text-xs">
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={item?.product?.price ?? 0}
            />
          </p>
          {item.variants && item.variants.length > 0 && (
            <div className="cart-row-variants flex flex-wrap gap-1.5">
              {item.variants.map((civ, index) => (
                <div
                  className="flex items-center gap-1 bg-[#F1F5F9] px-4 border border-[#DFE5F1]"
                  key={civ.variantId || index}
                >
                  <span className="text-[10px] text-foreground font-medium leading-5">
                    {civ.productVariant?.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Price and Quantity */}
        <div className="flex flex-col items-end justify-between">
          <div className="mt-2 flex items-center gap-1 rounded-full border border-neutral-200 dark:border-neutral-700">
            <EditItemQuantityButton item={item} type="minus" />
            <span className="w-6 text-center text-sm">{item.quantity}</span>
            <EditItemQuantityButton item={item} type="plus" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EditItemQuantityButton({
  item,
  type,
}: {
  item: CartItem;
  type: "plus" | "minus";
}) {
  const { updateCartItemAmount } = useCart();
  const [isLoading, setIsLoading] = useState(false);

  const currentAmount = item.quantity || 1;

  const handleQuantityChange = async () => {
    const newAmount = type === "plus" ? currentAmount + 1 : currentAmount - 1;

    setIsLoading(true);
    try {
      await updateCartItemAmount(item, newAmount);
    } catch (error) {
      console.error("Error updating cart item:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const maxStock = item.product.stock || 0;

  const isDisabled =
    isLoading ||
    (type === "minus" ? currentAmount <= 1 : currentAmount >= maxStock);

  return (
    <button
      aria-label={
        type === "plus" ? "Increase item quantity" : "Reduce item quantity"
      }
      className={cn(
        "ease flex h-full min-w-9 max-w-9 flex-none items-center justify-center rounded-full p-2 transition-all duration-200 hover:border-neutral-800",
        {
          "ml-auto": type === "minus",
        },
        isDisabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:opacity-80 cursor-pointer"
      )}
      disabled={isDisabled}
      onClick={handleQuantityChange}
      type="button"
    >
      {isLoading ? (
        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : type === "plus" ? (
        <HugeiconsIcon
          className="h-4 w-4 dark:text-neutral-500"
          icon={PlusSignIcon}
          strokeWidth={2}
        />
      ) : (
        <HugeiconsIcon
          className="h-4 w-4 dark:text-neutral-500"
          icon={MinusSignIcon}
          strokeWidth={2}
        />
      )}
    </button>
  );
}
