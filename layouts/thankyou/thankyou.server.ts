"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

export async function getOrder(orderId: string) {
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: {
      orderItems: {
        with: {
          product: true,
          variants: {
            with: {
              productVariant: {
                columns: {
                  id: true,
                  title: true,
                  price: true,
                },
              },
            },
          },
        },
      },
      billing: true,
    },
  });
  return order;
}
