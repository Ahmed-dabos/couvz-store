import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ProductForm } from "@/layouts/dashboard/products/product-form/product-form";
import { transformPhysicalProductData } from "@/layouts/dashboard/products/product-form/product-form.utils";
import { getSingleProduct } from "@/layouts/dashboard/products/products.server";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getSingleProduct(id);

  if (!product) {
    notFound();
  }

  // Transform the raw database data to form format
  const transformedData = transformPhysicalProductData(product);

  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          { href: "/dashboard/products", label: "Products" },
          { label: product.name },
        ]}
      />
      <ProductForm initialData={{ ...transformedData, id: product.id }} />
    </>
  );
}
