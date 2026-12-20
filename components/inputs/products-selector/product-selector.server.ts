"use server";

import { desc, ilike } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

export async function fetchFilteredProducts({
  search,
  page,
  limit,
}: {
  search: string;
  page: number;
  limit: number;
}) {
  const offset = (page - 1) * limit;

  return await db.query.products.findMany({
    columns: { id: true, name: true, images: true },
    ...(search ? { where: ilike(products.name, `%${search}%`) } : {}),
    orderBy: desc(products.createdAt),
    limit,
    offset,
  });
}

export async function fetchAllProductIds() {
  const rows = await db.query.products.findMany({
    columns: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function fetchProductsByIds(productIds: string[]) {
  if (productIds.length === 0) return [];

  const all = await db.query.products.findMany({
    columns: { id: true, name: true, images: true, createdAt: true },
  });

  return all.filter((p) => productIds.includes(p.id));
}
