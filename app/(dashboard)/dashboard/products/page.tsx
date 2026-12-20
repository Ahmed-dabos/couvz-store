import ProductsPage from "@/layouts/dashboard/products/products.page";

export default async function page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  return <ProductsPage searchParams={searchParams} />;
}
