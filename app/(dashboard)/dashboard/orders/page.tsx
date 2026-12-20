import OrdersPage from "@/layouts/dashboard/orders/orders.page";
import type { SearchParams } from "@/types";

export default async function page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <OrdersPage searchParams={searchParams} />;
}
