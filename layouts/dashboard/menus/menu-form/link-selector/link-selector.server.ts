"use server";
import { and, asc, eq, ilike, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { collections, pages, products } from "@/db/schema";
import type { LinkTargets } from "./link-selector.types";

export async function getMenuLinkTargets(
  search?: string
): Promise<LinkTargets> {
  const searchTerm = search?.trim() ?? "";

  const [pagesResult, productsResult, collectionsResult] = await Promise.all([
    // Pages: published, not home, belonging to this store
    db.query.pages.findMany({
      where: and(
        eq(pages.status, "published"),
        searchTerm ? ilike(pages.name, `%${searchTerm}%`) : undefined
      ),
      columns: { id: true, name: true, slug: true },
      limit: 10,
    }),

    // Products: active, belonging to this store
    db.query.products.findMany({
      where: and(
        notInArray(products.status, ["archived", "draft"]),
        searchTerm ? ilike(products.name, `%${searchTerm}%`) : undefined
      ),
      columns: { id: true, name: true, slug: true },
      orderBy: asc(products.name),
      limit: 10,
    }),

    // Collections: belonging to this store
    db.query.collections.findMany({
      where: and(
        searchTerm ? ilike(collections.name, `%${searchTerm}%`) : undefined
      ),
      columns: { id: true, name: true, slug: true },
      orderBy: asc(collections.name),
      limit: 10,
    }),

    // Blogs: belonging to this store's user, published
    // db.query.blogs.findMany({
    //   where: and(
    //     eq(blogs.authorId, user.id),
    //     eq(blogs.status, "published"),
    //     searchTerm ? ilike(blogs.title, `%${searchTerm}%`) : undefined
    //   ),
    //   columns: { id: true, title: true, slug: true },
    //   orderBy: asc(blogs.title),
    //   limit: 10,
    // }),
  ]);

  return {
    pages: pagesResult.map((p) => ({
      id: p.id,
      label: p.name,
      url: `/${p.slug}`,
    })),
    products: productsResult.map((p) => ({
      id: p.id,
      label: p.name,
      url: `/product/${p.slug}`,
    })),
    collections: collectionsResult.map((c) => ({
      id: c.id,
      label: c.name,
      url: `/collections/${c.slug}`,
    })),
    // blogs: blogsResult.map((b) => ({
    //   id: b.id,
    //   label: b.title,
    //   url: `/blog/${b.slug}`,
    // })),
  };
}
