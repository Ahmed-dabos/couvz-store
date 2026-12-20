import { Suspense } from "react";
import { ProductsSkeleton } from "@/components/skeletons/products-skeleton";
import { CollectionsSection } from "./components/collections-section";
import { HomeHero } from "./components/home-hero";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Suspense
        fallback={
          <div className="container">
            <ProductsSkeleton length={4} />
          </div>
        }
      >
        <CollectionsSection />
      </Suspense>
    </>
  );
}
