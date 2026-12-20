import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import type { CollectionWithProducts } from "@/layouts/home/home.server";
import { getCollectionsWithProducts } from "@/layouts/home/home.server";
import { ProductCard } from "@/layouts/products/product-card/product-card";
import { cn } from "@/lib/utils";

export async function CollectionsSection({
  className,
}: {
  className?: string;
}) {
  const collections = await getCollectionsWithProducts(20, 4);
  if (!collections || collections.length === 0) return null;

  return (
    <section
      aria-label="Product Collections"
      className={cn("w-full py-10", className)}
    >
      <div className="container">
        {collections.map((collection) => (
          <CollectionRow collection={collection} key={collection.id} />
        ))}
      </div>
    </section>
  );
}

interface CollectionRowProps {
  collection: CollectionWithProducts;
}

function CollectionRow({ collection }: CollectionRowProps) {
  if (
    !collection.collectionProducts ||
    collection.collectionProducts.length === 0
  )
    return null;

  return (
    <div className="space-y-4 py-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm md:text-2xl tracking-tight font-heading uppercase">
          {collection.name}
        </h2>
        <Link
          className="group flex items-center gap-0.5 transition-colors uppercase"
          href={`/collections/${collection.slug}`}
        >
          <span>View more</span>
          <HugeiconsIcon icon={ArrowRight01Icon} size={20} strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {collection.collectionProducts.slice(0, 5).map((product) => (
          <ProductCard key={product.product.id} product={product.product} />
        ))}
      </div>
    </div>
  );
}
