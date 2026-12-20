"use server";

import { and, count, desc, eq, ilike } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/db";
import { collectionProducts, collections } from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";

export async function getCollections({
  page,
  search,
  limit,
}: {
  page: number;
  search: string;
  limit: number;
}) {
  const offset = (page - 1) * limit;

  const conditions = search ? [ilike(collections.name, `%${search}%`)] : [];
  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [countResult, rows] = await Promise.all([
    db.select({ count: count() }).from(collections).where(whereClause),
    db
      .select({
        id: collections.id,
        name: collections.name,
        slug: collections.slug,
        image: collections.image,
        createdAt: collections.createdAt,
        numberOfProducts: count(collectionProducts.productId),
      })
      .from(collections)
      .leftJoin(
        collectionProducts,
        eq(collections.id, collectionProducts.collectionId)
      )
      .where(whereClause)
      .groupBy(collections.id, collections.name, collections.createdAt)
      .orderBy(desc(collections.createdAt))
      .limit(limit)
      .offset(offset),
  ]);

  return {
    data: rows,
    total: countResult[0]?.count ?? 0,
  };
}

export async function getCollection(id: string) {
  return await db.query.collections.findFirst({
    where: eq(collections.id, id),
    with: {
      collectionProducts: true,
    },
  });
}

export async function deleteCollectionAction(id: string) {
  try {
    const [deleted] = await db
      .delete(collections)
      .where(eq(collections.id, id))
      .returning({ slug: collections.slug });
    revalidatePath("/dashboard/collections");
    revalidateTag("home-collections", "max");
    revalidatePath(`/collections/${deleted?.slug}`);
    return { success: true, error: null, data: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
