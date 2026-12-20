"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { collectionProducts, collections } from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";
import {
  type CollectionFormValues,
  collectionFormSchema,
} from "./collection-form.dto";

type CollectionInsert = typeof collections.$inferInsert;

export async function submitCollectionForm(
  data: CollectionFormValues,
  collectionId?: string
) {
  try {
    const validated = collectionFormSchema.parse(data);

    const payload: CollectionInsert = {
      name: validated.name,
      slug: validated.slug,
      description: validated.description || null,
      image: validated.image || null,
      updatedAt: new Date().toISOString(),
      seo: validated.seo || null,
    };

    if (collectionId) {
      const updated = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(collections)
          .set(payload)
          .where(eq(collections.id, collectionId))
          .returning({ slug: collections.slug });

        await tx
          .delete(collectionProducts)
          .where(eq(collectionProducts.collectionId, collectionId));

        if (validated.products?.length) {
          await tx.insert(collectionProducts).values(
            validated.products.map((productId) => ({
              collectionId,
              productId,
            }))
          );
        }

        return updated;
      });

      revalidatePath("/dashboard/collections");
      revalidatePath("/", "layout");
      revalidatePath(`/collections/${updated?.slug}`);
      return { success: true, data: null, error: null };
    }

    const created = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(collections)
        .values(payload)
        .returning({ id: collections.id, slug: collections.slug });

      if (!created) {
        throw new Error("Failed to create collection");
      }

      if (validated.products?.length) {
        await tx.insert(collectionProducts).values(
          validated.products.map((productId) => ({
            collectionId: created.id,
            productId,
          }))
        );
      }
      return created;
    });

    revalidatePath("/dashboard/collections");
    revalidatePath("/", "layout");
    revalidatePath(`/collections/${created?.slug}`);
    return { success: true, data: null, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
