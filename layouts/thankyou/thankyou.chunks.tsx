import Image from "next/image";
import Link from "next/link";
import { PriceFormatter } from "@/components/price-formatter";
import { cn, getPublicUrl } from "@/lib/utils";
import type { Order } from "./thankyou.types";

export function ThankYouOrderItems({ order }: { order: Order }) {
  const orderItems = order.orderItems ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <h3 className="text-base font-medium text-foreground">
          Products ({orderItems.length})
        </h3>
        <div className="flex flex-col gap-0">
          {orderItems.map((item: Order["orderItems"][number]) => (
            <ThankYouOrderItem item={item} key={item.id} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ThankYouOrderItem({
  item,
}: {
  item: Order["orderItems"][number];
}) {
  return (
    <div className="order-item flex items-center justify-between py-3 border-b border-[#e4e4e7]">
      <div className="flex-3 flex items-center gap-3 sm:gap-4.5">
        {/* w-16 h-16 sm:w-36 sm:h-20 */}
        <Link
          className="w-16 sm:w-36 aspect-square sm:aspect-[1.74] rounded-lg overflow-hidden shrink-0"
          href={`/product/${item.product.slug}`}
        >
          {item.product.images && item.product.images.length > 0 ? (
            <Image
              alt={item.product.name}
              className="w-full h-full object-cover"
              height={83}
              src={getPublicUrl(item.product.images[0] || "", "studio")}
              width={144}
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400 text-xs">No image</span>
            </div>
          )}
        </Link>

        <div className="text-start">
          <Link
            className="text-md sm:text-base text-foreground hover:underline"
            href={`/product/${item.product.slug}`}
          >
            {item.product.name}
          </Link>
          <div className="flex flex-wrap gap-2.5 mt-1">
            {item.variants &&
              item.variants.length > 0 &&
              item.variants.map(
                (
                  civ: Order["orderItems"][number]["variants"][number],
                  index: number
                ) => (
                  <div
                    className="flex items-center gap-1 bg-[#FAFAFA] py-px px-2 rounded-full border border-[#E5E2F0]"
                    key={civ.variantId || index}
                  >
                    <span className="text-[11px] leading-5 text-[#9590A8]">
                      {civ.productVariant.title}
                    </span>
                  </div>
                )
              )}
            <div className="flex items-center gap-1 bg-[#FAFAFA] py-px px-2 rounded-full border border-[#E5E2F0]">
              <span className="text-[11px] leading-5 text-[#9590A8]">
                Quantity: {item.quantity}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-2 flex flex-col sm:flex-row items-end sm:items-center justify-between">
        <PriceFormatter
          className="text-lg  font-medium text-foreground flex gap-0.5 items-center"
          price={Number(item.amount)}
        />
      </div>
    </div>
  );
}

export function ThankYouOrderSummary({ order }: { order: Order }) {
  return (
    <div className="space-y-3">
      <SummaryRow label="Subtotal" value={order.subtotal || 0} />
      <SummaryRow label="Shipping" value={order.shippingTotal || 0} />
      <SummaryRow label="Total" value={order.total || 0} />
    </div>
  );
}

function SummaryRow({
  label,
  value,
  discount,
}: {
  label: string;
  value: string | number;
  discount?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-muted-foreground text-sm">
      <span>{label}</span>
      <span className="text-foreground text-base font-medium">
        {discount && "-"} <PriceFormatter price={value} />
      </span>
    </div>
  );
}

export function CheckoutCard({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border border-border rounded-xl bg-white", className)}>
      {title && (
        <h4 className="header text-foreground text-base font-medium px-6 py-4 border-b border-border">
          {title}
        </h4>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}
