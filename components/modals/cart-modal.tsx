"use client";

import { Cancel01Icon, ShoppingBag02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CartItemRow } from "@/components/cart-item";
import { PriceFormatter } from "@/components/price-formatter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { useCartModal } from "@/hooks/use-cart";
import { useCart } from "@/providers/cart-provider";

export default function CartModal({
  isMultiStore,
  isMarketplace = false,
}: {
  isMultiStore?: boolean;
  isMarketplace?: boolean;
}) {
  const pathname = usePathname();
  const { isOpen, onClose } = useCartModal();
  const { cart, subtotal, total } = useCart();

  useEffect(() => {
    onClose();
  }, [pathname]);

  return (
    <Sheet onOpenChange={onClose} open={isOpen}>
      <SheetContent className="w-[350px] md:w-[500px] max-w-full [&>button]:hidden">
        <SheetTitle className="sr-only">Zaher Cart</SheetTitle>

        <div className="space-y-5 py-6 h-svh flex flex-col ">
          <div className="flex items-center justify-between px-4">
            <p className="text-base font-medium text-foreground">Cart</p>
            <Button aria-label="Close cart" onClick={onClose} variant="outline">
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
            </Button>
          </div>
          {!cart || cart.length === 0 ? (
            <div className="mt-20 flex gap-6 w-full flex-col items-center justify-center overflow-hidden px-4">
              <HugeiconsIcon
                className="w-[115px] h-[95px] text-muted-foreground"
                icon={ShoppingBag02Icon}
                strokeWidth={1.25}
              />
              <p className="text-center text-base text-foreground">
                Cart is empty
              </p>
            </div>
          ) : (
            <>
              <div className="flex justify-between overflow-auto flex-1">
                <ul className="grow overflow-auto py-4 px-4">
                  {cart.map((i, index) => (
                    <CartItemRow
                      closeCart={onClose}
                      isMarketplace={isMarketplace}
                      item={i}
                      key={`cart-${index}`}
                    />
                  ))}
                </ul>
              </div>
              <div className="mt-auto px-4">
                <div className="pb-4 text-sm text-neutral-500 dark:text-neutral-400">
                  <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 pt-1 dark:border-neutral-700">
                    <p>Shipping</p>
                    <p className="text-right">Calculated at checkout</p>
                  </div>
                  <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 pt-1 dark:border-neutral-700">
                    <p>Total products (excluding tax)</p>
                    <span className="text-sm md:text-base font-semibold text-foreground">
                      <PriceFormatter
                        options={{ freeZeroLabel: false }}
                        price={subtotal}
                      />
                    </span>
                  </div>

                  <CartSummaryLine price={total} title="Total purchase price" />
                </div>
                <div className="flex justify-center items-center gap-5 flex-wrap">
                  <Button
                    className="flex border-primary py-3 px-5 h-auto flex-1"
                    onClick={onClose}
                    type="button"
                    variant="outline"
                  >
                    Continue shopping
                  </Button>
                  <Button
                    className="flex text-white bg-primary px-5 py-3 h-auto flex-1"
                    type="button"
                  >
                    <Link href={"/checkout"} prefetch={true}>
                      Complete purchase
                    </Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CartSummaryLine({
  title,
  price,
  numericFree,
  isLoading,
}: {
  title: string;
  price: number;
  numericFree?: boolean;
  isLoading?: boolean;
}) {
  return (
    <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 pt-1 dark:border-neutral-700">
      <p>{title}</p>

      {isLoading ? (
        <Spinner />
      ) : (
        <span className="text-sm md:text-base font-semibold text-foreground">
          <PriceFormatter options={{ freeZeroLabel: false }} price={price} />
        </span>
      )}
    </div>
  );
}
