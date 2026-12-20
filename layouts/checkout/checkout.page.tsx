import { getCart } from "@/actions/cart.actions";
import { CheckoutClient } from "./components/checkout-client";

export default async function CheckoutPage() {
  const cart = await getCart();
  return (
    <section className="py-14">
      <div className="container">
        <h1 className="font-heading text-2xl font-bold text-brand-dark mb-10 sm:text-3xl">
          Checkout
        </h1>
        <CheckoutClient cart={cart} />
      </div>
    </section>
  );
}
