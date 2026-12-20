"use server";

import { and, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { platformPopups } from "@/db/schema";
import type { PublicationStatus } from "@/db/types/enum.types";
import { handleServerActionError } from "@/lib/helpers";
export async function getPopups({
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
      whereClause.push(ilike(platformPopups.title, `%${q}%`));
    }

    const [popupsData, countResult] = await Promise.all([
      db.query.platformPopups.findMany({
        where: and(...whereClause),
        offset,
        limit,
        orderBy: desc(platformPopups.createdAt),
      }),
      db
        .select({ count: count() })
        .from(platformPopups)
        .where(and(...whereClause)),
    ]);

    return {
      data: popupsData,
      count: countResult[0]?.count || 0,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      count: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function deletePopupAction(popupId: string) {
  try {
    if (!popupId) {
      throw new Error("Popup ID is required");
    }

    await getAuthenticatedContext();

    await db.delete(platformPopups).where(eq(platformPopups.id, popupId));

    revalidatePath("/dashboard/popups");
    revalidateTag("popups", "max");

    return { data: null, success: true, error: null };
  } catch (error) {
    console.error("Error deleting popup:", error);
    return handleServerActionError(error);
  }
}

export async function togglePopupStatusAction(
  popupId: string,
  status: PublicationStatus
) {
  try {
    if (!popupId) {
      throw new Error("Popup ID is required");
    }

    await getAuthenticatedContext();

    await db
      .update(platformPopups)
      .set({ status })
      .where(eq(platformPopups.id, popupId));

    revalidatePath("/dashboard/popups");
    revalidateTag("popups", "max");

    return { data: null, success: true, error: null };
  } catch (error) {
    console.error("Error toggling popup:", error);
    return handleServerActionError(error);
  }
}

export async function getSinglePopup(id: string) {
  try {
    if (!id) {
      throw new Error("Popup ID is required");
    }
    await getAuthenticatedContext();

    const popup = await db.query.platformPopups.findFirst({
      where: eq(platformPopups.id, id),
    });
    return { success: true, data: popup, error: null };
  } catch (error) {
    const result = handleServerActionError(error);
    return {
      success: false,
      data: null,
      error: (result as { error?: string }).error ?? "Unknown error",
    };
  }
}
