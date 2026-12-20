import type { Metadata } from "next";
import CartPage from "@/layouts/cart/cart.page";

export const metadata: Metadata = {
  title: "Cart | RoDo Store",
  description: "Review your selected items and proceed to checkout.",
};

export default function Page() {
  return <CartPage />;
}
