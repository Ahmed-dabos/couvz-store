"use server";

import { and, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { platformBanners } from "@/db/schema";
import type { PublicationStatus } from "@/db/types/enum.types";
import { handleServerActionError } from "@/lib/helpers";

export async function getBanners({
  page,
  limit,
  q,
}: {
  page: number;
  limit: number;
  q: string;
}) {
  try {
    await getAuthenticatedContext();

    const offset = (page - 1) * limit;
    const whereClause: SQL[] = [];

    if (q) {
      whereClause.push(ilike(platformBanners.content, `%${q}%`));
    }

    const [bannersData, countResult] = await Promise.all([
      db.query.platformBanners.findMany({
        where: and(...whereClause),
        limit,
        offset,
        orderBy: desc(platformBanners.createdAt),
      }),
      db
        .select({ count: count() })
        .from(platformBanners)
        .where(and(...whereClause)),
    ]);

    return {
      data: bannersData,
      error: null,
      count: countResult[0]?.count || 0,
    };
  } catch (error) {
    console.error("Error fetching banners:", error);
    return {
      data: null,
      error: error instanceof Error ? error.message : "Unknown error",
      count: 0,
    };
  }
}

export async function deleteBanner(bannerId: string) {
  try {
    if (!bannerId) {
      throw new Error("Banner ID is required");
    }

    await getAuthenticatedContext();

    await db.delete(platformBanners).where(eq(platformBanners.id, bannerId));

    revalidatePath("/dashboard/banners");
    revalidateTag("banners", "max");

    return { data: null, success: true, error: null };
  } catch (error) {
    console.error("Error deleting banner:", error);
    return handleServerActionError(error);
  }
}

export async function toggleBannerAction(
  bannerId: string,
  status: PublicationStatus
) {
  try {
    if (!bannerId) {
      throw new Error("Banner ID is required");
    }

    await getAuthenticatedContext();

    await db
      .update(platformBanners)
      .set({ status })
      .where(eq(platformBanners.id, bannerId));

    revalidatePath("/dashboard/banners");
    revalidateTag("banners", "max");

    return { data: null, success: true, error: null };
  } catch (error) {
    console.error("Error toggling banner:", error);
    return handleServerActionError(error);
  }
}
