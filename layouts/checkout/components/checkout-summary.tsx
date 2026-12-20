import Image from "next/image";
import { PriceFormatter } from "@/components/price-formatter";
import type { CartItem } from "@/db/types/models.types";
import { calculateSubtotal } from "@/lib/checkout";
import { getPublicUrl } from "@/lib/utils";

export function CheckoutSummary({
  cart,
  shippingCost = 70,
}: {
  cart: CartItem[];
  shippingCost?: number;
}) {
  const subtotal = calculateSubtotal(cart);

  return (
    <aside className="w-full shrink-0 space-y-4">
      <h2 className="text-base font-semibold text-brand-dark">Order Summary</h2>

      <div className="border border-border p-5 space-y-4">
        {/* Items */}
        <div className="space-y-3">
          {cart.map(({ product, quantity }) => (
            <div className="flex items-center gap-3" key={product.id}>
              <div className="relative w-14 h-14 shrink-0 bg-[#FEF8EC] overflow-hidden">
                <Image
                  alt={product.name}
                  className="object-cover"
                  fill
                  sizes="56px"
                  src={getPublicUrl(product.images?.[0] || "", "studio")}
                />
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 rounded-full bg-brand-dark text-white text-[9px] font-bold">
                  {quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-brand-dark line-clamp-2 leading-snug">
                  {product.name}
                </p>
              </div>
              <p className="text-sm font-semibold text-brand-dark shrink-0">
                <PriceFormatter
                  options={{ freeZeroLabel: false }}
                  price={Number(product.price) * (quantity || 0)}
                />
              </p>
            </div>
          ))}
        </div>

        <div aria-hidden className="h-px bg-border" />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>
              <PriceFormatter
                options={{ freeZeroLabel: false }}
                price={subtotal}
              />
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={shippingCost}
            />
          </div>
        </div>

        <div aria-hidden className="h-px bg-border" />

        <div className="flex justify-between text-base font-bold text-brand-dark">
          <span>Total</span>
          <span>
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={subtotal + shippingCost}
            />
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 bg-muted/50">
        <svg
          aria-hidden
          className="shrink-0 text-brand-gold"
          fill="none"
          height="14"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="14"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        Payments are 100% secure and encrypted
      </div>
    </aside>
  );
}
