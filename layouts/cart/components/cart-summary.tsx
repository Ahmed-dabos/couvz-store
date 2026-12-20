import Link from "next/link";
import { PriceFormatter } from "@/components/price-formatter";
import { DUMMY_CART_ITEMS } from "../cart.constants";

const subtotal = DUMMY_CART_ITEMS.reduce(
  (sum, { product, quantity }) => sum + product.price * quantity,
  0
);

const TRUST_BADGES = [
  {
    icon: (
      <svg
        aria-hidden
        fill="none"
        height="22"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
        width="22"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    label: "Secure",
  },
  {
    icon: (
      <svg
        aria-hidden
        fill="none"
        height="22"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
        width="22"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    label: "Authentic",
  },
  {
    icon: (
      <svg
        aria-hidden
        fill="none"
        height="22"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
        width="22"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect height="13" width="15" x="1" y="3" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
    label: "Fast",
  },
] as const;

export function CartSummary() {
  return (
    <aside className="w-full lg:w-72 xl:w-80 shrink-0">
      <div className="space-y-6">
        <h2 className="font-heading text-xl font-semibold text-foreground">
          Order Summary
        </h2>

        {/* Line items */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold text-foreground">
              <PriceFormatter
                options={{ freeZeroLabel: false }}
                price={subtotal}
              />
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Shipping estimate</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200">
              Calculated at checkout
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Tax estimate</span>
            <span className="font-semibold text-foreground">
              <PriceFormatter options={{ freeZeroLabel: false }} price={0} />
            </span>
          </div>
        </div>

        <div aria-hidden className="h-px bg-border" />

        {/* Order total */}
        <div className="flex items-end justify-between">
          <span className="font-heading text-base font-semibold text-foreground">
            Order Total
          </span>
          <span className="font-heading text-2xl font-bold text-foreground">
            <PriceFormatter
              options={{ freeZeroLabel: false }}
              price={subtotal}
            />
          </span>
        </div>

        {/* CTA */}
        <Link
          className="flex items-center justify-center gap-3 w-full py-4 rounded-full text-sm font-bold text-white uppercase tracking-widest bg-brand-primary hover:opacity-90 transition-opacity"
          href="/checkout"
        >
          Proceed to Checkout
          <svg
            aria-hidden
            fill="none"
            height="16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            width="16"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-8 pt-2">
          {TRUST_BADGES.map((badge) => (
            <div
              className="flex flex-col items-center gap-1.5 text-foreground/40 hover:text-foreground/70 transition-colors"
              key={badge.label}
            >
              {badge.icon}
              <span className="text-[10px] font-semibold uppercase tracking-widest">
                {badge.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
