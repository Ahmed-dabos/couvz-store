"use server";

import { inArray } from "drizzle-orm";
import { getCart } from "@/actions/cart.actions";
import { db } from "@/db";
import {
  addresses,
  carts,
  orderItem,
  orderItemVariants,
  orders,
} from "@/db/schema";
import { calculateSubtotal } from "@/lib/checkout";
import { handleServerActionError } from "@/lib/helpers";
import { calculateProductPrice } from "@/lib/utils";
import governorates from "../egypt-governorates.json";
import {
  type CheckoutFormValues,
  checkoutFormSchema,
} from "./checkout-form.dto";

const getShippingCost = (iso2: string): number =>
  governorates.find((g) => g.iso2 === iso2)?.shippingCost ?? 100;

const roundCurrency = (value: number): number => {
  return Math.round(value * 100) / 100;
};

export async function completeCheckoutAction(formData: CheckoutFormValues) {
  try {
    const cart = await getCart();

    if (!cart || cart.length === 0) {
      throw new Error("Cart is empty");
    }

    const subtotal = calculateSubtotal(cart);
    const validatedFields = checkoutFormSchema.parse(formData);
    const shippingCost = getShippingCost(validatedFields.state);

    const result = await db.transaction(async (tx) => {
      const [address] = await tx
        .insert(addresses)
        .values({
          ...validatedFields,
          country: "EG",
        })
        .returning({ id: addresses.id });

      if (!address) {
        throw new Error("Failed to create address");
      }

      const [order] = await tx
        .insert(orders)
        .values({
          // userId: user.id,
          billingId: address.id,
          total: (subtotal + shippingCost).toString(),
          subtotal: subtotal.toString(),
          shippingTotal: shippingCost.toString(),
          taxTotal: "0".toString(),
          status: "pending_payment",
        })
        .returning({ id: orders.id, orderNumber: orders.orderNumber });

      if (!order) {
        throw new Error("Failed to create order");
      }

      const orderItems = cart.map((item) => {
        const quantity = item.quantity;
        const variantPrice =
          item.variants?.reduce(
            (sum, civ) => sum + (Number(civ.productVariant?.price) || 0),
            0
          ) || 0;

        const unitPrice = Number(item.product.price) + variantPrice;

        const priceAfterDiscount = calculateProductPrice(
          unitPrice,
          item.product.discount
        );

        const productDiscount = roundCurrency(unitPrice - priceAfterDiscount);

        return {
          orderId: order.id,
          productId: item.product.id,
          amount: priceAfterDiscount,
          quantity,
          metadata: {
            unit_price: unitPrice.toString(),
            product_discount: productDiscount.toString(),
            vat_percentage: 0,
          },
        };
      });

      const insertedOrderItems = await tx
        .insert(orderItem)
        .values(orderItems)
        .returning({ id: orderItem.id });

      const orderItemVariantsToInsert: (typeof orderItemVariants.$inferInsert)[] =
        [];

      for (let i = 0; i < insertedOrderItems.length; i++) {
        const cartItem = cart[i];
        const orderItemResult = insertedOrderItems[i];
        if (!cartItem) continue;
        if (!orderItemResult) continue;

        if (cartItem.variants?.length) {
          for (const v of cartItem.variants) {
            orderItemVariantsToInsert.push({
              orderItemId: orderItemResult.id,
              variantId: v.variantId,
            });
          }
        }
      }

      if (orderItemVariantsToInsert.length > 0) {
        await tx.insert(orderItemVariants).values(orderItemVariantsToInsert);
      }

      await tx.delete(carts).where(
        inArray(
          carts.id,
          cart.map((item) => item.id)
        )
      );
      return { orderId: order.id, orderNumber: order.orderNumber };
    });

    return { success: true, data: result, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
