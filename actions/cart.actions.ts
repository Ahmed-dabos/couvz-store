"use server";

import { and, count, desc, eq, inArray, notInArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { cartItemVariants, carts, products } from "@/db/schema";
import type { CartItem } from "@/db/types/models.types";
import { getAuthenticatedContext, getCurrentUser } from "./auth.actions";

export const getCart = cache(async (): Promise<CartItem[]> => {
  // const user = await getCurrentUser();

  let sessionId = (await cookies()).get("_ecommerce_guid")?.value;

  if (!sessionId) {
    // Only create session if we have a user (server context)
    sessionId = await createCartSession();
  }

  const whereConditions = [
    eq(carts.sessionId, sessionId),
    inArray(
      carts.productId,
      db
        .select({ id: products.id })
        .from(products)
        .where(notInArray(products.status, ["draft", "archived"]))
    ),
  ];

  try {
    const data = await db.query.carts.findMany({
      with: {
        product: {
          columns: {
            id: true,
            name: true,
            slug: true,
            images: true,
            price: true,
            stock: true,
            discount: true,
          },
        },
        variants: {
          with: {
            productVariant: {
              columns: {
                id: true,
                title: true,
                price: true,
                stock: true,
              },
            },
          },
        },
      },
      orderBy: [desc(carts.createdAt)],
      where: and(...whereConditions),
    });

    if (!data) return [];

    return data;
  } catch (error) {
    console.error("Error getting cart:", error);
    return [];
  }
});

export const getCartCount = cache(async (): Promise<number> => {
  const user = await getCurrentUser();

  const sessionId = (await cookies()).get("_ecommerce_guid")?.value;

  if (!sessionId) {
    return 0;
  }

  const whereConditions = [
    user ? eq(carts.userId, user.id) : eq(carts.sessionId, sessionId || ""),
    inArray(
      carts.productId,
      db
        .select({ id: products.id })
        .from(products)
        .where(notInArray(products.status, ["draft", "archived"]))
    ),
  ];

  try {
    const [result] = await db
      .select({ count: count() })
      .from(carts)
      .where(and(...whereConditions));
    return result?.count ?? 0;
  } catch (error) {
    console.error("Error getting cart count:", error);
    return 0;
  }
});

export const syncCartWithServer = async () => {
  try {
    const { user } = await getAuthenticatedContext();
    const sessionId = (await cookies()).get("_ecommerce_guid")?.value;

    if (!(user && sessionId)) return;

    // Only insert if there are new items
    await db
      .update(carts)
      .set({
        userId: user.id,
      })
      .where(eq(carts.sessionId, sessionId || ""));
  } catch (error) {
    console.error("Error syncing cart with server:", error);
  }
};

export const addToCartAction = async ({
  productId,
  quantity,
  variants,
}: {
  productId: string;
  quantity?: number;
  variants?: string[];
}) => {
  const user = await getCurrentUser();

  let cartId: string | undefined;

  if (!user) {
    cartId = (await cookies()).get("_ecommerce_guid")?.value;
    if (!cartId) {
      cartId = await createCartSession();
    }
  }

  try {
    const normalizedVariants = variants ?? [];

    const conditions = [eq(carts.productId, productId)];
    if (user) {
      conditions.push(eq(carts.userId, user.id));
    } else {
      conditions.push(eq(carts.sessionId, cartId || ""));
    }

    const existingCartItems = await db.query.carts.findMany({
      where: and(...conditions),
      with: {
        variants: true,
      },
    });

    const existingCartItem = existingCartItems.find((item) => {
      const itemVariants = (item.variants || []).map((v) => v.variantId).sort();
      return (
        item.productId === productId &&
        itemVariants.length === normalizedVariants.length &&
        itemVariants.every((v, i) => v === normalizedVariants[i])
      );
    });

    if (existingCartItem) {
      await db
        .update(carts)
        .set({
          quantity: (existingCartItem.quantity || 0) + (quantity || 1),
        })
        .where(eq(carts.id, existingCartItem.id));

      return { success: true };
    }

    // Insert new cart item
    const [newCartItem] = await db
      .insert(carts)
      .values({
        userId: user?.id,
        productId,
        sessionId: cartId,
        isNotified: false,
        quantity: quantity || 1,
      })
      .returning({ id: carts.id });

    if (newCartItem && normalizedVariants.length > 0) {
      const civValues = normalizedVariants.map((vId) => ({
        cartItemId: newCartItem.id,
        variantId: vId,
      }));
      await db.insert(cartItemVariants).values(civValues);
    }

    revalidatePath("/profile/checkout", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error adding to cart:", error);
    return { success: false, error };
  }
};

export const removeFromCartMutation = async (cartItemId: string) => {
  try {
    if (!cartItemId) throw new Error("Cart item ID is required");

    await db.delete(carts).where(eq(carts.id, cartItemId));

    revalidatePath("/checkout", "layout");
    revalidatePath("/", "layout");
  } catch (error) {
    console.error("Error removing from cart:", error);
    throw error;
  }
};

export const updateCartItemAmountMutation = async (
  cartItem: {
    id: string | null;
    productId: string;
  },
  newAmount: number
) => {
  try {
    if (!cartItem.id) throw new Error("Cart item ID is required");
    if (newAmount < 0) throw new Error("Amount cannot be negative");

    if (newAmount === 0) {
      await db.delete(carts).where(eq(carts.id, cartItem.id));
      revalidatePath("/profile", "layout");
      revalidatePath("/checkout", "layout");
      revalidatePath("/", "layout");
      return { success: true };
    }

    // Fetch associated variants to check stock
    const item = await db.query.carts.findFirst({
      where: eq(carts.id, cartItem.id),
      with: {
        product: true,
      },
    });

    if (!item?.product) {
      return {
        success: false,
        error: "Product not found",
      };
    }

    if (item.product.stock !== null && item.product.stock < newAmount) {
      return {
        success: false,
        error: `Insufficient stock for ${item.product.name}`,
      };
    }

    // Update the cart item
    await db
      .update(carts)
      .set({ quantity: newAmount })
      .where(eq(carts.id, cartItem.id));

    revalidatePath("/profile");

    return { success: true };
  } catch (error) {
    console.error("Error updating cart item amount:", error);
    return { success: false, error };
  }
};

export const clearFromCartMutation = async (storeId?: string) => {
  try {
    const { user } = await getAuthenticatedContext();

    if (!user) return null;

    await db.delete(carts).where(eq(carts.userId, user.id));
  } catch (error) {
    console.error("Error clearing cart:", error);
    return { success: false, error };
  }
};

// TODO: CHECK THIS FUNCTION WITH ABDULLAH BEFORE PUSH TO PRODUCTION
export const createCartSession = async (): Promise<string> => {
  const isDevelopment = process.env.NODE_ENV === "development";
  const cookieOptions = {
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 30,
    secure: !isDevelopment,
  };

  const cartId = crypto.randomUUID();
  try {
    const cookieStore = await cookies();
    cookieStore.set("_ecommerce_guid", cartId, cookieOptions);
  } catch {
    // cookies().set() is not allowed during rendering;
  }

  return cartId;
};
