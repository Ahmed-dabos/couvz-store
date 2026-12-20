import CollectionsPage from "@/layouts/dashboard/collections/collections.page";

export default async function page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  return <CollectionsPage searchParams={searchParams} />;
}
