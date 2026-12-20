import { Suspense } from "react";
import { PageHero } from "@/components/page-hero";
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton";
import { ProductsList } from "./components/products-list";

export default function ShopPage() {
  return (
    <>
      <PageHero
        description="Discover our carefully curated collection of products that suit every occasion and style."
        label="Our Collection"
        title="Shop Now"
      />

      {/* Product grid */}
      <section className="py-8 md:py-12">
        <div className="container">
          <Suspense fallback={<ProductsSkeleton length={5} />}>
            <ProductsList />
          </Suspense>
        </div>
      </section>
    </>
  );
}
