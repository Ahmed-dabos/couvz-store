"use client";

import {
  MinusSignIcon,
  PackageRemoveIcon,
  PlusSignIcon,
  ShoppingBag02Icon,
  Tag,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { PriceFormatter } from "@/components/price-formatter";
import type { ProductDiscount } from "@/db/types/common.types";
import type { SingleProduct } from "@/db/types/models.types";
import {
  calculateDiscountPercentage,
  calculateProductPrice,
  cn,
} from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";

export function DiscountBadge({
  product,
  className,
}: {
  product: SingleProduct;
  className?: string;
}) {
  if (!(product.discount?.enabled && product.discount?.value)) return null;

  const numericPrice = Number(product.price);
  if (Number.isNaN(numericPrice)) return null;

  const discountPercentage = calculateDiscountPercentage(
    Number(product.price),
    product.discount
  );

  if (!discountPercentage || discountPercentage <= 0) return null;

  return (
    <div
      className={cn(
        "inline-flex items-center bg-primary-100/85 text-primary rounded-lg border-primary border font-medium z-10",
        "text-sm px-2.5 py-1.5 gap-1 md:px-3 md:gap-1.5",
        className
      )}
    >
      <HugeiconsIcon icon={Tag} size={16} strokeWidth={2.5} />

      <span className="leading-[11px]" style={{ direction: "ltr" }}>
        -{discountPercentage}%
      </span>
    </div>
  );
}

export function SoldOutBadge({
  product,
  className,
}: {
  product: SingleProduct;
  className?: string;
}) {
  const hadDiscount = product.discount && product.discount?.enabled;

  const isSoldOut =
    product.stock === 0 &&
    (!product.productVariants?.length ||
      product.productVariants.every((v) => (v.stock ?? 0) === 0));

  if (hadDiscount && !isSoldOut)
    return (
      <div
        className={cn(
          "inline-flex items-center bg-black/85 text-white rounded-lg font-medium z-10",
          "text-sm px-2.5 py-1.5 gap-1 md:px-3 md:gap-1.5",
          className
        )}
      >
        <span>Sale</span>
      </div>
    );

  if (!isSoldOut) return null;
  return (
    <div
      className={cn(
        "inline-flex items-center bg-black/85 text-white rounded-lg font-medium z-10",
        "text-sm px-2.5 py-1.5 gap-1 md:px-3 md:gap-1.5",
        className
      )}
    >
      <HugeiconsIcon icon={PackageRemoveIcon} size={16} strokeWidth={2} />
      <span>Sold Out</span>
    </div>
  );
}

export function ProductPrice({
  price,
  discount,

  className,
}: {
  price: number;
  discount?: ProductDiscount | null;
  className?: string;
}) {
  const basePrice = Number(price);
  const discountedPrice = calculateProductPrice(basePrice, discount);

  const originalPrice = basePrice;
  const finalPrice = discountedPrice;

  const hasDiscount = discount?.enabled && discount?.value;

  return (
    <div
      className={cn(
        "flex flex-row flex-wrap gap-2 justify-center gap-y-0 items-center",
        className
      )}
    >
      {hasDiscount && (
        <PriceFormatter
          className="line-through text-foreground/70 relative flex items-center text-xs md:text-base"
          data-slot="discounted-price"
          price={originalPrice}
        />
      )}
      <PriceFormatter
        className="text-foreground font-medium text-base md:text-xl"
        data-slot="price"
        price={finalPrice}
      />
    </div>
  );
}

export function StarRating({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}) {
  const filled = Math.min(5, Math.round(rating));
  return (
    <div
      aria-label={`${rating.toFixed(1)} من 5، ${reviewCount} تقييم`}
      className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted-foreground"
      role="img"
    >
      <span aria-hidden className="flex gap-px text-brand-gold">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i}>{i < filled ? "★" : "☆"}</span>
        ))}
      </span>
      <span className="tabular-nums">({reviewCount})</span>
    </div>
  );
}

export function ProductCardCartActions({
  product,
}: {
  product: SingleProduct;
}) {
  const { addToCart, cart, updateCartItemAmount } = useCart();
  const [adding, setAdding] = useState(false);
  const [adjusting, setAdjusting] = useState<"minus" | "plus" | null>(null);

  const line = cart.find((c) => c.productId === product.id);
  const inCart = Boolean(line);
  const canAdjust = Boolean(line?.id);
  const maxStock = line?.product?.stock ?? product.stock;
  const qty = line?.quantity ?? 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    try {
      await addToCart({ item: product });
    } finally {
      setAdding(false);
    }
  };

  const adjust = async (delta: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!line?.id) return;
    const next = qty + delta;
    const mode = delta < 0 ? "minus" : "plus";
    setAdjusting(mode);
    try {
      if (next < 1) {
        await updateCartItemAmount(line, 0);
      } else {
        await updateCartItemAmount(line, next);
      }
    } finally {
      setAdjusting(null);
    }
  };

  const plusDisabled =
    !canAdjust || adjusting !== null || (maxStock > 0 && qty >= maxStock);

  const minusDisabled = !canAdjust || adjusting !== null || qty <= 0;

  if (!inCart) {
    return (
      <button
        className="flex w-full items-center justify-center gap-2 rounded-md bg-white/95 px-2 py-3 text-[11px] font-semibold  shadow-sm backdrop-blur-sm transition-colors cursor-pointer disabled:opacity-60"
        disabled={adding}
        onClick={handleAdd}
        type="button"
      >
        {adding ? (
          <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <HugeiconsIcon icon={ShoppingBag02Icon} size={15} strokeWidth={1.6} />
        )}
        Add to Cart
      </button>
    );
  }

  if (!canAdjust) {
    return (
      <div className="flex w-full items-center justify-center gap-2 rounded-md bg-white/95 px-2 py-3 text-[11px] font-semibold text-brand-dark shadow-sm backdrop-blur-sm">
        <span className="tabular-nums">{qty}</span>
        <span className="size-3.5 animate-spin rounded-full border-2 border-brand-dark border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-between gap-2 rounded-md bg-white/95 px-2 py-2.5 text-brand-dark shadow-sm backdrop-blur-sm">
      <button
        aria-label="Decrease quantity"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 transition-colors hover:bg-brand-dark hover:text-white dark:border-neutral-600",
          minusDisabled && "pointer-events-none opacity-40"
        )}
        disabled={minusDisabled}
        onClick={(e) => adjust(-1, e)}
        type="button"
      >
        {adjusting === "minus" ? (
          <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <HugeiconsIcon
            className="size-4"
            icon={MinusSignIcon}
            strokeWidth={2}
          />
        )}
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
        {qty}
      </span>
      <button
        aria-label="Increase quantity"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 transition-colors hover:bg-brand-dark hover:text-white dark:border-neutral-600",
          plusDisabled && "pointer-events-none opacity-40"
        )}
        disabled={plusDisabled}
        onClick={(e) => adjust(1, e)}
        type="button"
      >
        {adjusting === "plus" ? (
          <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <HugeiconsIcon
            className="size-4"
            icon={PlusSignIcon}
            strokeWidth={2}
          />
        )}
      </button>
    </div>
  );
}
