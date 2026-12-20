"use server";

import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { pages } from "@/db/schema";
import type { PublicationStatus } from "@/db/types/enum.types";
import { handleServerActionError } from "@/lib/helpers";

export async function getPage(id: string) {
  try {
    return await db.query.pages.findFirst({
      where: eq(pages.id, id),
    });
  } catch (error) {
    handleServerActionError(error);
  }
}

export async function getPages({
  q,
  currentPage,
  itemsPerPage,
  tab,
}: {
  q: string;
  currentPage: number;
  itemsPerPage: number;
  tab: string;
}) {
  try {
    const offset = (currentPage - 1) * itemsPerPage;
    const whereClause: any[] = [];

    if (q) {
      whereClause.push(
        or(ilike(pages.name, `%${q}%`), ilike(pages.slug, `%${q}%`))
      );
    }

    if (tab && tab !== "all") {
      whereClause.push(eq(pages.status, tab as any));
    }

    const finalWhereClause =
      whereClause.length > 0 ? and(...whereClause) : undefined;

    const [pagesData, [count]] = await Promise.all([
      db.query.pages.findMany({
        where: finalWhereClause,
        orderBy: desc(pages.createdAt),
        offset,
        limit: itemsPerPage,
      }),
      db
        .select({ count: sql<number>`count(*)` })
        .from(pages)
        .where(finalWhereClause),
    ]);

    return {
      data: pagesData,
      count: count?.count || 0,
    };
  } catch (error) {
    return {
      data: null,
      count: 0,
      error: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function togglePageStatus({
  id,
  status,
}: {
  id: string;
  status: PublicationStatus;
}) {
  try {
    const toggledPage = await db
      .update(pages)
      .set({ status })
      .where(eq(pages.id, id));
    revalidatePath("/pages");

    return {
      success: true,
      data: toggledPage,
      error: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function deletePage(id: string) {
  try {
    await db.delete(pages).where(eq(pages.id, id));
    revalidatePath("/pages");
    return {
      success: true,
      data: null,
      error: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}
