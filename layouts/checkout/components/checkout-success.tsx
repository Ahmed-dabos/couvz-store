export function CheckoutSuccess({ orderNumber }: { orderNumber: number }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-5">
      <h2 className="font-heading text-2xl font-bold text-brand-dark">
        Order Placed!
      </h2>
      <p className="text-muted-foreground max-w-sm text-sm">
        Thank you for your order. You'll receive a confirmation email shortly.
        Your jewelry is being prepared with love.
      </p>
      <p className="text-sm font-semibold text-brand-gold">
        Order #{orderNumber}
      </p>
      <a
        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-brand-dark mt-2 hover:opacity-90 transition-opacity"
        href="/shop"
        style={{
          background:
            "linear-gradient(90deg, #98741B 0%, #D9A520 50%, #EDC55E 100%)",
        }}
      >
        Continue Shopping
      </a>
    </div>
  );
}
