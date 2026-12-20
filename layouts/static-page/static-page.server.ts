"use server";

import { and, eq } from "drizzle-orm";
import { unstable_cache as NextCache } from "next/cache";
import { cache } from "react";
import { db } from "@/db";
import { pages } from "@/db/schema";

export const getStaticPages = NextCache(
  async () => {
    try {
      const staticPages = await db.query.pages.findMany({
        where: and(eq(pages.status, "published")),
        columns: {
          name: true,
          slug: true,
        },
      });

      return staticPages;
    } catch (_) {
      return [];
    }
  },
  ["static-pages"],
  { tags: ["static-pages"], revalidate: 86400 }
);

export const getPageBySlug = cache(async (slug: string) => {
  try {
    const pageRequest = await db.query.pages.findFirst({
      where: and(eq(pages.slug, slug), eq(pages.status, "published")),
    });

    return pageRequest;
  } catch (_) {
    return null;
  }
});
