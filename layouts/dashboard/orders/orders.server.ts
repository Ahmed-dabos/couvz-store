"use server";

import { and, count, desc, eq, inArray, type SQL, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  orderItem,
  orders,
  products,
  productVariants,
  stockMovements,
} from "@/db/schema";
import type { FulfillmentStatus, OrderStatus } from "@/db/types/enum.types";
import { handleServerActionError } from "@/lib/helpers";

export async function getOrderStats() {
  const [result] = await db
    .select({
      total: count(),
      revenue: sql<string>`SUM(${orders.total}::numeric) FILTER (WHERE ${orders.fulfillmentStatus} IN ('confirmed', 'delivered', 'fulfilled'))`,
      pendingPayment: sql<number>`COUNT(*) FILTER (WHERE ${orders.status} = 'pending_payment')`,
      completed: sql<number>`COUNT(*) FILTER (WHERE ${orders.status} = 'completed')`,
    })
    .from(orders);

  return {
    total: result?.total ?? 0,
    revenue: Number(result?.revenue ?? 0),
    pendingPayment: Number(result?.pendingPayment ?? 0),
    completed: Number(result?.completed ?? 0),
  };
}

export async function getOrders(
  page: number,
  search: string,
  limit: number,
  filters?: { status?: string[]; fulfillmentStatus?: string[] }
) {
  const offset = (page - 1) * limit;

  const numericSearch = search ? Number.parseInt(search, 10) : Number.NaN;
  const conditions: SQL[] = [];

  if (!Number.isNaN(numericSearch)) {
    conditions.push(eq(orders.orderNumber, numericSearch));
  }
  if (filters?.status?.length) {
    conditions.push(inArray(orders.status, filters.status as OrderStatus[]));
  }
  if (filters?.fulfillmentStatus?.length) {
    conditions.push(
      inArray(
        orders.fulfillmentStatus,
        filters.fulfillmentStatus as FulfillmentStatus[]
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [countResult, rows] = await Promise.all([
    db.select({ value: count() }).from(orders).where(where),
    db.query.orders.findMany({
      ...(where ? { where } : {}),
      limit,
      offset,
      orderBy: desc(orders.createdAt),
      with: { profile: true, billing: true },
    }),
  ]);

  return {
    data: rows,
    total: countResult[0]?.value ?? 0,
  };
}

export async function getSingleOrder(id: string) {
  return await db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      profile: true,
      billing: true,
      orderItems: {
        with: {
          product: true,
          variants: {
            with: {
              productVariant: true,
            },
          },
        },
      },
    },
  });
}

export async function updateOrderStatusAction(id: string, status: OrderStatus) {
  try {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
    revalidatePath("/dashboard/orders");
    revalidatePath(`/dashboard/orders/${id}`);
    return { success: true, error: null, data: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}

// confirmed = stock out (-1), everything else (incl. returned) = neutral (0)
// "returned" restores stock implicitly by transitioning away from confirmed
const fulfillmentStockPosition = (status: FulfillmentStatus) =>
  status === "confirmed" ? -1 : 0;

async function adjustOrderStock(orderId: string, delta: number) {
  const reason = delta < 0 ? "order_confirmed" : "order_returned";

  const items = await db.query.orderItem.findMany({
    where: eq(orderItem.orderId, orderId),
    with: { variants: true },
  });

  await Promise.all(
    items.map(async (item) => {
      const adjustment = delta * item.quantity;

      if (item.variants.length > 0) {
        return Promise.all(
          item.variants.map(async (v) => {
            const [updated] = await db
              .update(productVariants)
              .set({ stock: sql`${productVariants.stock} + ${adjustment}` })
              .where(eq(productVariants.id, v.variantId))
              .returning({ stock: productVariants.stock });

            const stockAfter = updated?.stock ?? 0;
            const stockBefore = stockAfter - adjustment;

            await db.insert(stockMovements).values({
              productId: item.productId,
              variantId: v.variantId,
              orderId,
              reason,
              delta: adjustment,
              stockBefore,
              stockAfter,
            });
          })
        );
      }

      const [updated] = await db
        .update(products)
        .set({ stock: sql`${products.stock} + ${adjustment}` })
        .where(eq(products.id, item.productId))
        .returning({ stock: products.stock });

      const stockAfter = updated?.stock ?? 0;
      const stockBefore = stockAfter - adjustment;

      await db.insert(stockMovements).values({
        productId: item.productId,
        variantId: null,
        orderId,
        reason,
        delta: adjustment,
        stockBefore,
        stockAfter,
      });
    })
  );
}

export async function updateFulfillmentStatusAction(
  id: string,
  status: FulfillmentStatus
) {
  try {
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      columns: { fulfillmentStatus: true },
    });

    const prevStatus = order?.fulfillmentStatus ?? "pending";
    const delta =
      fulfillmentStockPosition(status) - fulfillmentStockPosition(prevStatus);

    await db
      .update(orders)
      .set({ fulfillmentStatus: status })
      .where(eq(orders.id, id));

    if (delta !== 0) await adjustOrderStock(id, delta);

    revalidatePath("/dashboard/orders");
    revalidatePath(`/dashboard/orders/${id}`);
    return { success: true, error: null, data: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
