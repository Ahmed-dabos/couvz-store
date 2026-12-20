"use server";

import { and, count, desc, eq, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { products } from "@/db/schema";
import type { PublicationStatus } from "@/db/types/enum.types";
import { handleServerActionError } from "@/lib/helpers";

export async function getProducts(page: number, search: string, limit: number) {
  const offset = (page - 1) * limit;

  const conditions = search ? [ilike(products.name, `%${search}%`)] : [];

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [countResult, rows] = await Promise.all([
    db.select({ count: count() }).from(products).where(whereClause),
    db.query.products.findMany({
      ...(whereClause ? { where: whereClause } : {}),
      limit,
      offset,
      orderBy: desc(products.createdAt),
    }),
  ]);

  return {
    data: rows,
    total: countResult[0]?.count ?? 0,
  };
}

export async function getSingleProduct(id: string) {
  return await db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      productOptions: true,
      productVariants: true,
    },
  });
}

export async function deleteProductAction(id: string) {
  try {
    await db.delete(products).where(eq(products.id, id));
    revalidatePath("/dashboard/products");
    return { success: true, error: null, data: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function toggleProductStatusAction(
  id: string,
  status: PublicationStatus
) {
  try {
    await db
      .update(products)
      .set({
        status,
      })
      .where(eq(products.id, id));

    revalidatePath("/dashboard/products");

    return {
      success: true,
      error: null,
      data: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}
