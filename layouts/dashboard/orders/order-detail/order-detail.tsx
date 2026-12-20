import {
  File01Icon,
  Location01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { PriceFormatter } from "@/components/price-formatter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, getPublicUrl } from "@/lib/utils";
import { FulfillmentStatusBadge } from "../components/fulfillment-status-badge";
import { OrderStatusBadge } from "../components/order-status-badge";
import type { getSingleOrder } from "../orders.server";
import {
  FulfillmentStatusSelect,
  OrderStatusSelect,
} from "./order-detail.client";

type Order = NonNullable<Awaited<ReturnType<typeof getSingleOrder>>>;

export function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
      {/* Left: items + summary */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        {/* Order items table */}
        <div className="rounded-xl border bg-white overflow-hidden">
          <div className="px-4 py-3 border-b bg-neutral-50">
            <h2 className="font-semibold text-sm text-neutral-700">
              Order Items ({order.orderItems.length})
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-4">Product</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-end">Unit Price</TableHead>
                <TableHead className="text-end px-4">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.orderItems.map((item) => {
                const productImages = item.product?.images;
                const images = Array.isArray(productImages)
                  ? (productImages as string[])
                  : [];
                const thumb = images[0];
                const variantLabels = item.variants
                  .map((v) => v.productVariant?.title)
                  .filter(Boolean)
                  .join(" / ");

                return (
                  <TableRow key={item.id}>
                    <TableCell className="px-4">
                      <div className="flex items-center gap-3">
                        {thumb ? (
                          <Image
                            alt={item.product?.name ?? "Product"}
                            className="size-12 rounded-lg object-cover border border-neutral-100 shrink-0"
                            height={48}
                            src={getPublicUrl(thumb, "studio")}
                            width={48}
                          />
                        ) : (
                          <div className="size-12 rounded-lg border border-dashed border-neutral-200 bg-neutral-50 flex items-center justify-center shrink-0">
                            <HugeiconsIcon
                              className="size-5 text-neutral-300"
                              icon={File01Icon}
                              strokeWidth={1.5}
                            />
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-sm text-neutral-900 truncate">
                            {item.product?.name ?? "Deleted product"}
                          </span>
                          {variantLabels && (
                            <span className="text-xs text-neutral-500">
                              {variantLabels}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-sm">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-end text-sm">
                      <PriceFormatter
                        options={{ freeZeroLabel: false }}
                        price={item.amount}
                      />
                    </TableCell>
                    <TableCell className="text-end px-4 font-semibold text-sm">
                      <PriceFormatter
                        options={{ freeZeroLabel: false }}
                        price={item.amount * item.quantity}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Order summary */}
        <div className="rounded-xl border bg-white p-4 flex flex-col gap-2">
          <h2 className="font-semibold text-sm text-neutral-700 mb-2">
            Summary
          </h2>
          <div className="flex justify-between text-sm text-neutral-600">
            <span>Subtotal</span>
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={order.subtotal}
            />
          </div>
          <div className="flex justify-between text-sm text-neutral-600">
            <span>Shipping</span>
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={order.shippingTotal}
            />
          </div>
          <div className="flex justify-between text-sm text-neutral-600">
            <span>Tax</span>
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={order.taxTotal}
            />
          </div>
          <div className="border-t pt-2 mt-1 flex justify-between font-bold text-neutral-900">
            <span>Total</span>
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={order.total}
            />
          </div>
        </div>
      </div>

      {/* Right: sidebar cards */}
      <div className="flex flex-col gap-4">
        {/* Order info */}
        <div className="rounded-xl border bg-white p-4 flex flex-col gap-3">
          <h2 className="font-semibold text-sm text-neutral-700">Order Info</h2>
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Order #</span>
              <span className="font-medium">#{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Date</span>
              <span className="font-medium">{formatDate(order.createdAt)}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-400">Order</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-400">Fulfillment</span>
              <FulfillmentStatusBadge status={order.fulfillmentStatus} />
            </div>
          </div>
        </div>

        {/* Order status */}
        <div className="rounded-xl border bg-white p-4 flex flex-col gap-3">
          <h2 className="font-semibold text-sm text-neutral-700">
            Order Status
          </h2>
          <OrderStatusSelect
            currentStatus={order.status ?? "pending"}
            orderId={order.id}
          />
        </div>

        {/* Fulfillment status */}
        <div className="rounded-xl border bg-white p-4 flex flex-col gap-3">
          <h2 className="font-semibold text-sm text-neutral-700">
            Fulfillment Status
          </h2>
          <FulfillmentStatusSelect
            currentStatus={order.fulfillmentStatus}
            orderId={order.id}
          />
        </div>

        {/* Customer */}
        {order.profile && (
          <div className="rounded-xl border bg-white p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                className="size-4 text-neutral-500"
                icon={UserIcon}
                strokeWidth={1.5}
              />
              <h2 className="font-semibold text-sm text-neutral-700">
                Customer
              </h2>
            </div>
            <div className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-neutral-900">
                {order.profile.fullName ?? "—"}
              </span>
              {order.profile.email && (
                <span className="text-neutral-500 text-xs">
                  {order.profile.email}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Billing address */}
        {order.billing && (
          <div className="rounded-xl border bg-white p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                className="size-4 text-neutral-500"
                icon={Location01Icon}
                strokeWidth={1.5}
              />
              <h2 className="font-semibold text-sm text-neutral-700">
                Billing Address
              </h2>
            </div>
            <div className="flex flex-col gap-0.5 text-sm text-neutral-600">
              <span className="font-medium text-neutral-900">
                {order.billing.firstName} {order.billing.lastName}
              </span>
              <span>{order.billing.phone}</span>
              <span>{order.billing.addressLine1}</span>
              {order.billing.addressLine2 && (
                <span>{order.billing.addressLine2}</span>
              )}
              <span>
                {order.billing.city}, {order.billing.state}{" "}
                {order.billing.postalCode}
              </span>
              <span className="uppercase">{order.billing.country}</span>
              {order.billing.notes && (
                <p className="mt-1 text-xs text-neutral-500 italic">
                  {order.billing.notes}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
