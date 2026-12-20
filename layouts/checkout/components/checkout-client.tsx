"use client";

import { useState } from "react";
import type { CartItem } from "@/db/types/models.types";
import { CheckoutForm } from "./checkout-form/checkout-form";
import { CheckoutSummary } from "./checkout-summary";

export function CheckoutClient({ cart }: { cart: CartItem[] }) {
  const [shippingCost, setShippingCost] = useState(80);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
      <div className="col-span-8">
        <CheckoutForm onShippingCostChange={setShippingCost} />
      </div>
      <div className="col-span-4">
        <CheckoutSummary cart={cart} shippingCost={shippingCost} />
      </div>
    </div>
  );
}
