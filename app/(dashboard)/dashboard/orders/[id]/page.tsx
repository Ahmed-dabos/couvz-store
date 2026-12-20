import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { OrderDetail } from "@/layouts/dashboard/orders/order-detail/order-detail";
import { getSingleOrder } from "@/layouts/dashboard/orders/orders.server";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getSingleOrder(id);

  if (!order) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          { href: "/dashboard/orders", label: "Orders" },
          { label: `Order #${order.orderNumber}` },
        ]}
      />
      <OrderDetail order={order} />
    </>
  );
}
