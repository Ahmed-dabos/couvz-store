import Image from "next/image";
import Link from "next/link";
import { PriceFormatter } from "@/components/price-formatter";
import { DUMMY_CART_ITEMS } from "../cart.constants";

export function CartItems() {
  return (
    <div className="flex-1 min-w-0 space-y-10">
      {/* Title */}
      <h1 className="font-heading text-3xl font-bold text-foreground">
        Your Bag{" "}
        <span className="text-base font-normal text-muted-foreground">
          ({DUMMY_CART_ITEMS.length} Items)
        </span>
      </h1>

      {/* Cart item cards */}
      <div className="space-y-4">
        {DUMMY_CART_ITEMS.map(({ product, quantity }) => (
          <div
            className="flex gap-5 p-5 border border-border rounded-xl bg-white"
            key={product.id}
          >
            {/* Product image */}
            <Link className="shrink-0" href={`/shop/${product.slug}`}>
              <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-[#F5F0EB]">
                <Image
                  alt={product.name}
                  className="object-cover"
                  fill
                  sizes="112px"
                  src={product.image}
                />
              </div>
            </Link>

            {/* Details */}
            <div className="flex flex-1 flex-col gap-3 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5 min-w-0">
                  <h3 className="font-heading text-lg font-semibold text-foreground leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {product.category}
                  </p>
                </div>
                <p className="text-lg font-bold text-brand-primary shrink-0">
                  <PriceFormatter
                    options={{ freeZeroLabel: false }}
                    price={product.price * quantity}
                  />
                </p>
              </div>

              {/* Quantity + Remove */}
              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-4">
                  <button
                    aria-label="Decrease quantity"
                    className="flex items-center justify-center w-7 h-7 rounded-full border border-border text-foreground/60 hover:border-foreground hover:text-foreground transition-colors text-base"
                    type="button"
                  >
                    −
                  </button>
                  <span
                    aria-live="polite"
                    className="text-sm font-semibold w-4 text-center"
                  >
                    {quantity}
                  </span>
                  <button
                    aria-label="Increase quantity"
                    className="flex items-center justify-center w-7 h-7 rounded-full border border-border text-foreground/60 hover:border-foreground hover:text-foreground transition-colors text-base"
                    type="button"
                  >
                    +
                  </button>
                </div>

                <button
                  aria-label={`Remove ${product.name}`}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors uppercase tracking-wider"
                  type="button"
                >
                  <svg
                    aria-hidden
                    fill="none"
                    height="13"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    width="13"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Continue Shopping */}
      <Link
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        href="/shop"
      >
        <svg
          aria-hidden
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
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Continue Shopping
      </Link>

      {/* Refill section */}
      <div className="space-y-5 pt-4 border-t border-border">
        <h2 className="font-heading text-xl font-semibold text-foreground">
          Refill Your Routine
        </h2>
        {/* <div className="grid grid-cols-3 gap-4">
          {REFILL_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div> */}
      </div>
    </div>
  );
}
