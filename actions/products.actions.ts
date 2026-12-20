"use server";

import { ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

export async function searchProducts(
  query: string,
  page: number,
  limit: number
) {
  try {
    const offset = (page - 1) * limit;
    const results = await db.query.products.findMany({
      with: {
        productVariants: true,
        productOptions: true,
      },
      where: or(
        ilike(products.name, `%${query}%`),
        ilike(products.description, `%${query}%`)
      ),
      limit,
      offset,
    });

    console.log(results);

    return results ?? [];
  } catch (_) {
    return [];
  }
}
