"use server";

import { cache } from "react";
import { db } from "@/db";
import type { SingleProduct } from "@/db/types/models.types";

export const getProductBySlug = cache(
  async (slug: string, domain: string): Promise<SingleProduct | null> => {
    const decodedSlug = decodeURIComponent(slug);

    const product = await db.query.products.findFirst({
      where: (products, { eq, and, notInArray }) => {
        const conditions = [
          eq(products.slug, decodedSlug),
          notInArray(products.status, ["draft", "archived"]),
        ];

        return and(...conditions);
      },

      with: {
        productVariants: true,
        productOptions: true,
      },
    });

    if (!product) {
      return null;
    }

    return product;
  }
);
