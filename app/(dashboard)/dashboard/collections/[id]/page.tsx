import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { CollectionForm } from "@/layouts/dashboard/collections/collection-form";
import { getCollection } from "@/layouts/dashboard/collections/collections.server";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const collection = await getCollection(id);

  if (!collection) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          { href: "/dashboard/collections", label: "Collections" },
          { label: collection.name },
        ]}
      />
      <CollectionForm
        initialData={{
          id: collection.id,
          name: collection.name,
          slug: collection.slug,
          description: collection.description,
          image: collection.image as string | null,
          products: collection.collectionProducts.map((cp) => cp.productId),
        }}
      />
    </>
  );
}
