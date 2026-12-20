import type { Metadata } from "next";
import CheckoutPage from "@/layouts/checkout/checkout.page";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your purchase securely.",
};

export default function Page() {
  return <CheckoutPage />;
}
