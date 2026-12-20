"use server";

import { eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { productOptions, products, productVariants } from "@/db/schema";
import type { ProductVariant } from "@/db/types/models.types";
import { handleServerActionError } from "@/lib/helpers";
import { type ProductFormValues, productFormSchema } from "./product-form.dto";
import { generateAllCombinations } from "./product-form.utils";

type ProductInsert = typeof products.$inferInsert;

function parseInteger(value: string | undefined): number | null {
  if (!value || value.trim() === "") return null;
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? null : n;
}

// Simplified function to handle variants for both add and update operations
async function handleProductVariants(
  tx: any,
  productId: string,
  variants: ProductFormValues["variants"],
  basePrice: number,
  baseStock: number
) {
  // Fetch all existing variants for this product to perform a sync/diff
  const existingVariants = await tx
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, productId));

  if (!variants?.options || variants.options.length === 0) {
    // If we have no options/variants in the new data, soft-delete any existing active ones
    const activeVariantIds = existingVariants
      .filter((v: ProductVariant) => !v.isDeleted)
      .map((v: ProductVariant) => v.id);

    if (activeVariantIds.length > 0) {
      await tx
        .update(productVariants)
        .set({
          isDeleted: true,
          sku: sql`CASE WHEN sku IS NOT NULL THEN sku || '-deleted-' || EXTRACT(EPOCH FROM NOW())::text ELSE NULL END`,
          updatedAt: new Date().toISOString(),
        })
        .where(inArray(productVariants.id, activeVariantIds));
    }
    return;
  }

  // Bulk insert product options
  const optionsToInsert = variants.options.map((option, index) => ({
    productId,
    name: option.type,
    position: index + 1,
    values: option.values,
  }));

  await tx.insert(productOptions).values(optionsToInsert);

  // Create a map to quickly find existing variants by their option combinations
  const existingMap = new Map<string, ProductVariant>();
  for (const variant of existingVariants) {
    const key = `${variant.option1 || ""}|${variant.option2 || ""}|${variant.option3 || ""}`;
    existingMap.set(key, variant);
  }

  // Generate all possible combinations from the options using centralized function
  const allCombinations = generateAllCombinations(variants.options);

  // Create a map to store price/stock/image/discount/lowStock overrides from the flat UI data
  const variantOverrides = new Map<
    string,
    {
      price: number;
      stock: number;
      image: string | null;
      discountPrice: number | null;
      lowStockThreshold: number | null;
      sku: string | undefined;
      barcode: string | undefined;
      isActive: boolean;
    }
  >();

  if (variants.variants && variants.variants.length > 0) {
    // Process the flat UI data to extract overrides
    for (const variant of variants.variants) {
      const title =
        variant.title || Object.values(variant.combination).join(" / ");
      variantOverrides.set(title, {
        price: variant.price ?? basePrice,
        stock: variant.stock ?? baseStock,
        image: variant.image || null,
        discountPrice: variant.discountPrice ?? 0,
        lowStockThreshold: variant.lowStockThreshold ?? 0,
        sku: variant.sku,
        barcode: variant.barcode,
        isActive: variant.isActive ?? true,
      });
    }
  }

  const processedVariantIds = new Set<string>();

  // Use a transaction-safe way to sync variants
  for (let i = 0; i < allCombinations.length; i++) {
    const combination = allCombinations[i];
    if (!combination) continue;

    const combinationValues = Object.values(combination);
    const key = `${combinationValues[0] || ""}|${combinationValues[1] || ""}|${combinationValues[2] || ""}`;
    const title = Object.values(combination).join(" / ");

    let override = variantOverrides.get(title);
    if (!override) {
      const mainValue = combinationValues[0];
      if (mainValue) {
        override = variantOverrides.get(mainValue);
      }
    }

    const variantData = {
      productId,
      title,
      price: (override?.price ?? basePrice).toString(),
      stock: override?.stock ?? baseStock,
      imageUrl: override?.image || null,
      position: i + 1,
      option1: combinationValues[0] || null,
      option2: combinationValues[1] || null,
      option3: combinationValues[2] || null,
      discountPrice: (override?.discountPrice ?? 0).toString(),
      lowStockThreshold: override?.lowStockThreshold ?? 0,
      sku: override?.sku || null,
      barcode: override?.barcode || null,
      isDeleted: false,
    };

    const existing = existingMap.get(key);
    if (existing) {
      // Update existing variant (even if it was soft-deleted)
      await tx
        .update(productVariants)
        .set({
          ...variantData,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(productVariants.id, existing.id));
      processedVariantIds.add(existing.id);
    } else {
      // Insert new variant
      await tx.insert(productVariants).values(variantData);
    }
  }

  // Soft-delete remaining variants that were not in the new list
  const remainingVariantIds = existingVariants
    .filter(
      (v: ProductVariant) => !(processedVariantIds.has(v.id) || v.isDeleted)
    )
    .map((v: ProductVariant) => v.id);

  if (remainingVariantIds.length > 0) {
    await tx
      .update(productVariants)
      .set({
        isDeleted: true,
        // Suffix SKU to avoid unique constraint conflicts if a new variant uses it
        sku: sql`CASE WHEN sku IS NOT NULL THEN sku || '-deleted-' || EXTRACT(EPOCH FROM NOW())::text ELSE NULL END`,
      })
      .where(inArray(productVariants.id, remainingVariantIds));
  }
}

export async function submitProductForm(
  data: ProductFormValues,
  productId?: string
) {
  try {
    const validated = productFormSchema.parse(data);

    console.log(validated);

    const payload: ProductInsert = {
      name: validated.name,
      slug: validated.slug,
      excerpt: validated.excerpt || null,
      description: validated.description || null,
      price: validated.price,
      stock: parseInteger(validated.stock) ?? 0,
      lowStockThreshold: parseInteger(validated.lowStockThreshold) ?? 5,
      isFeatured: validated.isFeatured,
      images: validated.images.length > 0 ? validated.images : null,
      updatedAt: new Date().toISOString(),
      discount:
        validated.discount.enabled && validated.discount.value !== null
          ? { ...validated.discount, value: validated.discount.value }
          : null,
      seo: validated.seo || null,
    };

    if (productId) {
      const result = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(products)
          .set(payload)
          .where(eq(products.id, productId))
          .returning({ id: products.id, slug: products.slug });

        await tx
          .delete(productOptions)
          .where(eq(productOptions.productId, productId));

        // Handle variants using unified sync function
        await handleProductVariants(
          tx,
          productId,
          validated.variants,
          Number(validated.price),
          Number(validated.stock)
        );

        return updated;
      });

      revalidatePath("/dashboard/products");
      revalidatePath(`/product/${result?.slug}`);
      revalidatePath("/", "layout");
      return { success: true, data: result, error: null };
    }

    const result = await db.transaction(async (tx) => {
      const [created] = await db
        .insert(products)
        .values(payload)
        .returning({ id: products.id, slug: products.slug });

      // Handle variants using unified function
      await handleProductVariants(
        tx,
        created.id,
        validated.variants,
        Number(validated.price),
        Number(validated.stock)
      );
      return created;
    });
    revalidatePath("/dashboard/products");
    revalidatePath(`/product/${result?.slug}`);
    revalidatePath("/", "layout");
    return { success: true, data: result, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
