import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EMAIL_ADDRESS } from "@/constants/socials";
import SuccessIcon from "./success-icon";
import {
  CheckoutCard,
  ThankYouOrderItems,
  ThankYouOrderSummary,
} from "./thankyou.chunks";
import type { Order } from "./thankyou.types";

export function ThankYouPage({ order }: { order: Order }) {
  return (
    <div className="min-h-screen">
      <div className="w-full max-w-[800px] mx-auto px-4 pt-4 pb-12">
        <div className="flex flex-col items-stretch gap-6 pb-20">
          <div className="flex flex-col items-center">
            <SuccessIcon />
            <div className="text-center">
              <h1 className="text-xl font-bold text-[#1A1528] leading-9">
                Order Placed Successfully! 🎉
              </h1>
              <p className="text-md text-[#4B4669] mt-4">
                Thank you for choosing Couvz, order number #{order.orderNumber}
              </p>
            </div>
          </div>

          <div className="flex gap-x-6 gap-y-3 items-stretch sm:items-center justify-center flex-col sm:flex-row">
            <Button
              className="px-4 py-[13px] rounded-lg h-11 gap-1.5"
              render={<Link href="/shop" />}
              variant="default"
            >
              Continue Shopping
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
            </Button>
          </div>

          <CheckoutCard
            className="[&_.content]:p-4 [&_.content]:sm:p-6"
            title=""
          >
            <ThankYouOrderItems order={order} />
          </CheckoutCard>
          <CheckoutCard title="Order Summary">
            <ThankYouOrderSummary order={order} />
          </CheckoutCard>

          {order.billing && (
            <CheckoutCard title="Order Details">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Contact Information</h4>
                  <p className="text-gray-600 text-sm">
                    {order.billing.firstName} {order.billing.lastName}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {order.billing.phone || "-"}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Shipping Address</h4>
                  <div className="text-gray-600 text-sm space-y-1">
                    <p>
                      {order.billing.firstName} {order.billing.lastName}
                    </p>
                    <p>{order.billing.addressLine1}</p>
                    {order.billing.addressLine2 && (
                      <p>{order.billing.addressLine2}</p>
                    )}
                    <p>{order.billing.city}</p>
                    <p>{order.billing.postalCode}</p>
                    <p>{order.billing.country}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium  mb-2">Billing Address</h4>
                  <div className="text-gray-600 text-sm space-y-1">
                    <p>
                      {order.billing.firstName} {order.billing.lastName}
                    </p>
                    <p>{order.billing.addressLine1}</p>
                    {order.billing.addressLine2 && (
                      <p>{order.billing.addressLine2}</p>
                    )}
                    <p>{order.billing.city}</p>
                    <p>{order.billing.postalCode}</p>
                    <p>{order.billing.country}</p>
                  </div>
                </div>
              </div>
            </CheckoutCard>
          )}

          <div className="flex flex-wrap items-stretch sm:items-center justify-between flex-col sm:flex-row gap-4">
            <div className="flex gap-x-6 gap-y-3 items-stretch sm:items-center justify-center flex-col sm:flex-row">
              <Button
                className="px-4 py-[13px] rounded-lg h-11 border border-primary text-primary hover:bg-primary/5"
                render={<Link href="/" />}
                variant="outline"
              >
                Return to Home
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
              </Button>
              <Button
                className="px-4 py-[13px] rounded-lg h-11 gap-1.5"
                variant="default"
              >
                <Link href="/shop">Continue Shopping</Link>
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Need help?</span>
              <Link
                className="text-primary text-sm cursor-pointer underline hover:no-underline transition-all"
                href={`mailto:${EMAIL_ADDRESS}`}
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
