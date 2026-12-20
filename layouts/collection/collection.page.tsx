import { COLLECTIONS } from "@/lib/dummy-data";
import { CollectionHeader } from "./components/collection-header";
import { CollectionProducts } from "./components/collection-products";

export default function CollectionPage({ slug }: { slug: string }) {
  const collection = COLLECTIONS.find((c) => c.slug === slug) ?? COLLECTIONS[0];

  return (
    <>
      <CollectionHeader collection={collection} />

      <section className="py-12">
        <div className="container">
          <CollectionProducts collectionSlug={collection.slug} />
        </div>
      </section>
    </>
  );
}
