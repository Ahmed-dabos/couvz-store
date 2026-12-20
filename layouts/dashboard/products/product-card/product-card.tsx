"use client";

import { Calendar03Icon, File01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { PriceFormatter } from "@/components/price-formatter";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/db/types/models.types";
import { formatDate, getPublicUrl } from "@/lib/utils";

import { ProductCardActions } from "./product-card.chunks";

const STATUS_VARIANT: Record<string, "default" | "outline" | "secondary"> = {
  published: "default",
  draft: "secondary",
  archived: "outline",
};

export function ProductCard({ product }: { product: Product }) {
  const images = Array.isArray(product.images)
    ? (product.images as string[])
    : [];
  const thumb = images[0];

  return (
    <div className="mb-4 flex min-w-0 items-center gap-4 rounded-xl border bg-white p-4 transition-shadow hover:shadow-sm sm:min-w-[500px]">
      <div className="shrink-0">
        {thumb ? (
          <Image
            alt={product.name}
            className="aspect-square h-36 w-36 rounded-lg border-2 border-neutral-100 object-cover"
            height={140}
            src={getPublicUrl(thumb, "studio")}
            width={140}
          />
        ) : (
          <div className="flex h-36 w-36 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 aspect-square">
            <HugeiconsIcon
              className="size-12 text-neutral-300"
              icon={File01Icon}
              strokeWidth={1.5}
            />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-bold text-lg text-neutral-900">
              {product.name}
            </h3>
            <p className="mt-0.5 text-neutral-500 text-sm">/{product.slug}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1">
            <Badge
              className="font-medium text-xs uppercase"
              variant={STATUS_VARIANT[product.status] ?? "outline"}
            >
              {product.status}
            </Badge>
            {product.isFeatured ? (
              <Badge className="font-medium text-xs" variant="default">
                Featured
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-3 text-neutral-600 text-sm">
          <span className="font-semibold text-neutral-900">
            <PriceFormatter
              currency="$"
              options={{ freeZeroLabel: false, mode: "prefix" }}
              price={product.price}
            />
          </span>
          {product.comparePrice ? (
            <span className="text-xs text-neutral-400 line-through">
              <PriceFormatter
                currency="$"
                options={{ freeZeroLabel: false, mode: "prefix" }}
                price={product.comparePrice}
              />
            </span>
          ) : null}
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon
              className="size-3.5 shrink-0"
              icon={Calendar03Icon}
              strokeWidth={2}
            />
            <span className="text-xs">
              Updated:{" "}
              <span className="font-medium">
                {formatDate(product.updatedAt)}
              </span>
            </span>
          </div>
          <span className="text-xs text-neutral-500">
            Stock: {product.stock}
          </span>
        </div>

        <ProductCardActions product={product} />
      </div>
    </div>
  );
}
