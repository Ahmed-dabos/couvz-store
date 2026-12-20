"use server";

import { eq, type InferSelectModel } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";

export type CollectionWithProducts = InferSelectModel<
  typeof schema.collections
> & {
  collectionProducts: (InferSelectModel<typeof schema.collectionProducts> & {
    product: InferSelectModel<typeof schema.products>;
  })[];
};

export const getCollectionsWithProducts = async (
  limit = 4,
  _productsPerCollection = 5
): Promise<CollectionWithProducts[]> => {
  try {
    const collectionsData = await db.query.collections.findMany({
      // orderBy: asc(collections.sortOrder),
      limit,
      with: {
        collectionProducts: {
          with: {
            product: {
              with: {
                productVariants: true,
                productOptions: true,
              },
            },
          },
        },
      },
    });
    return collectionsData;
  } catch (error) {
    console.error("Error fetching collections:", error);
    return [];
  }
};

/** Single collection for storefront `/collection/[slug]` (not cached; slug-specific). */
export async function getCollectionBySlug(
  slug: string
): Promise<CollectionWithProducts | undefined> {
  try {
    return await db.query.collections.findFirst({
      where: eq(schema.collections.slug, slug),
      with: {
        collectionProducts: {
          with: {
            product: {
              with: {
                productVariants: true,
                productOptions: true,
              },
            },
          },
        },
      },
    });
  } catch (error) {
    console.error("Error fetching collection by slug:", error);
    return undefined;
  }
}
