"use server";

import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

const PAGE_SIZE = 10;

export async function getProducts({
  page,
  limit = PAGE_SIZE,
}: {
  page: number;
  limit?: number;
}) {
  const offset = (page - 1) * limit;

  const [totalCountResult, data] = await Promise.all([
    db
      .select({ count: count() })
      .from(products)
      .where(eq(products.status, "published")),
    db.query.products.findMany({
      with: {
        productVariants: true,
        productOptions: true,
      },
      where: eq(products.status, "published"),
      orderBy: [desc(products.createdAt)],
      offset,
      limit,
    }),
  ]);

  return {
    data,
    count: totalCountResult[0]?.count || 0,
  };
}
