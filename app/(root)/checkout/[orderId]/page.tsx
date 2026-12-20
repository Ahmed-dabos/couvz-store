import { ThankYouPage } from "@/layouts/thankyou/thankyou.page";
import { getOrder } from "@/layouts/thankyou/thankyou.server";

async function retryGetOrderById(
  orderId: string,
  maxRetries = 5,
  delay = 1000
) {
  for (let i = 0; i < maxRetries; i++) {
    const result = await getOrder(orderId);
    if (result) return result;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return null;
}

export default async function CheckoutOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const result = await retryGetOrderById(orderId, 10, 2000);
  if (!result) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Order Not Found</h1>
          <p className="text-gray-600 mt-2">
            The order you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  return <ThankYouPage order={result} />;
}
