import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { db } from "@/db";
import { getCollectionBySlug } from "@/layouts/home/home.server";
import { ProductCard } from "@/layouts/products/product-card/product-card";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const collections = await db.query.collections.findMany({
    columns: { slug: true },
  });
  return collections.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    return { title: "Collection" };
  }
  return {
    title: collection.seo?.metaTitle || `${collection.name} | COUVZ`,
    description: collection.seo?.metaDescription ?? undefined,

    alternates: {
      canonical: `/collections/${slug}`,
    },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const rows = collection.collectionProducts ?? [];

  return (
    <>
      <PageHero
        breadcrumbs={[{ href: "/", label: "Home" }, { label: collection.name }]}
        description={collection.description ?? undefined}
        label="Collections"
        title={collection.name}
      />
      <section className="py-10 md:py-14">
        <div className="container">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {rows.map((cp) => (
              <ProductCard key={cp.product.id} product={cp.product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
