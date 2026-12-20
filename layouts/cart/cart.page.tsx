import { CartItems } from "./components/cart-items";
import { CartSummary } from "./components/cart-summary";

export default function CartPage() {
  return (
    <section className="py-14">
      <div className="container">
        <h1 className="font-heading text-2xl font-bold text-brand-dark mb-10 sm:text-3xl">
          Shopping Cart
        </h1>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          <CartItems />
          <CartSummary />
        </div>
      </div>
    </section>
  );
}
