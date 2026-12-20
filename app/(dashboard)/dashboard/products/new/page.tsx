import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ProductForm } from "@/layouts/dashboard/products/product-form/product-form";

export default async function Page() {
  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          { href: "/dashboard/products", label: "Products" },
          { label: "New" },
        ]}
      />
      <ProductForm />
    </>
  );
}
