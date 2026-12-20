"use client";

import Image from "next/image";
import Link from "next/link";
import type { SingleProduct } from "@/db/types/models.types";
import { cn, getPublicUrl } from "@/lib/utils";
import { ProductPrice, SoldOutBadge } from "./product-card.chunks";

export function ProductCard({
  product,
  className,
}: {
  product: SingleProduct;
  className?: string;
}) {
  // const { isInCart } = useCart();
  // const inCart = isInCart(product.id);

  return (
    <Link
      className={cn(
        "group rounded-lg border border-border bg-white transition-colors duration-300 hover:border-brand-gold",
        className
      )}
      href={`/product/${product.slug}`}
      prefetch={true}
    >
      <div className="relative overflow-hidden rounded-t-lg bg-brand-cream">
        <div className="relative aspect-3/4">
          <div className="block size-full">
            {Array.isArray(product.images) && product.images.length > 0 && (
              <Image
                alt={product.name}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                src={getPublicUrl(product.images[0], "studio")}
              />
            )}
          </div>

          {/* <DiscountBadge className="absolute top-2 left-2" product={product} /> */}
          <SoldOutBadge
            className="absolute bottom-2 left-2"
            product={product}
          />
        </div>
      </div>

      <div className="px-3 pb-4 pt-3 text-center">
        <h3 className="mt-1 text-[13px] font-medium leading-snug text-brand-dark line-clamp-2 transition-colors group-hover:text-brand-burgundy sm:text-[14px]">
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <span className="text-[14px] font-semibold text-brand-dark">
            <ProductPrice
              discount={product.discount}
              price={Number(product.price)}
            />
          </span>
          {/* {product.price ? (
            <span className="text-xs text-muted-foreground line-through">
              <PriceFormatter
                options={{ freeZeroLabel: false }}
                price={product.originalPrice}
              />
            </span>
          ) : null} */}
        </div>
      </div>
    </Link>
  );
}
