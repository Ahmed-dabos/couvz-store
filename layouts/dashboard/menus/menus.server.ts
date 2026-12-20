"use server";

import { and, asc, eq, ilike, inArray, notInArray, sql } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import type { WEBSITE_MENU_TYPES } from "@/db/constants";
import {
  collections,
  pages,
  products,
  websiteMenus,
  websiteMenusLink,
} from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";
import type { LinkTargets, MenuItem, MenuType } from "./menus.types";

function buildMenuTree(
  items: {
    id: string;
    name: string;
    url: string;
    order: number;
    isVisible: boolean;
    newTab: boolean;
    parentId: string | null;
  }[]
): MenuItem[] {
  const itemMap = new Map<string, MenuItem>();
  const rootItems: MenuItem[] = [];

  for (const item of items) {
    itemMap.set(item.id, {
      id: item.id,
      name: item.name,
      url: item.url,
      order: item.order,
      isVisible: item.isVisible,
      newTab: item.newTab,
      parentId: item.parentId,
      urlType: item.url.startsWith("http") ? "externalPage" : "internalPage",
      children: [],
    });
  }

  for (const item of itemMap.values()) {
    if (item.parentId === null) {
      rootItems.push(item);
    } else {
      const parent = itemMap.get(item.parentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(item);
      } else {
        rootItems.push(item);
      }
    }
  }

  const sortByOrder = (a: MenuItem, b: MenuItem) => a.order - b.order;
  rootItems.sort(sortByOrder);
  for (const item of rootItems) {
    if (item.children && item.children.length > 0) {
      item.children.sort(sortByOrder);
    }
  }

  return rootItems;
}

export async function getMenusByType(type: MenuType) {
  try {
    if (!type) throw new Error("Menu type is required");

    const { user } = await getAuthenticatedContext();
    if (!user) throw new Error("User not found");

    const menu = await db.query.websiteMenus.findFirst({
      where: and(eq(websiteMenus.type, type)),
      columns: { id: true },
    });

    if (!menu) {
      return {
        success: true,
        data: [],
        error: null,
      };
    }

    const menuLinks = await db.query.websiteMenusLink.findMany({
      where: eq(websiteMenusLink.menuId, menu.id),
      orderBy: [asc(websiteMenusLink.order)],
      columns: {
        id: true,
        name: true,
        url: true,
        order: true,
        isVisible: true,
        newTab: true,
        parentId: true,
      },
    });

    const menuLinksWithType = buildMenuTree(menuLinks);

    return {
      success: true,
      data: menuLinksWithType,
      error: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function getWebsiteInternalPages(storeId: string) {
  try {
    if (!storeId) throw new Error("Store ID is required");

    const { user } = await getAuthenticatedContext();
    if (!user) throw new Error("User not found");

    const internalPages = await db.query.pages.findMany({
      where: and(eq(pages.status, "published")),
      columns: {
        id: true,
        name: true,
        slug: true,
      },
    });

    return {
      success: true,
      data: internalPages,
      error: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function getOrCreateMenuId(
  type: (typeof WEBSITE_MENU_TYPES)[number]
) {
  if (!type) throw new Error("Type is required");

  const { user } = await getAuthenticatedContext();
  if (!user) throw new Error("Unauthorized");

  const existing = await db.query.websiteMenus.findFirst({
    where: eq(websiteMenus.type, type),
    columns: { id: true },
  });

  if (existing) return existing.id;

  const [created] = await db
    .insert(websiteMenus)
    .values({ type, isActive: true })
    .returning({ id: websiteMenus.id });

  if (!created) throw new Error("Failed to create menu");

  return created.id;
}

export async function updateMenusOrder(
  updates: { id: string; order: number }[],
  menuType: MenuType
) {
  try {
    if (updates.length === 0) return { success: true, data: null, error: null };
    if (!menuType) throw new Error("Menu type is required");

    const { user } = await getAuthenticatedContext();
    if (!user) throw new Error("User not found");

    const menu = await db.query.websiteMenus.findFirst({
      where: and(eq(websiteMenus.type, menuType)),
      columns: { id: true },
    });

    if (!menu) throw new Error(`${menuType} menu not found`);

    const ids = updates.map((u) => u.id);

    const orderCase = sql.join(
      [
        sql`(case`,
        ...updates.map(
          (u) => sql`when ${websiteMenusLink.id} = ${u.id} then ${u.order}`
        ),
        sql`end)::smallint`,
      ],
      sql.raw(" ")
    );

    await db
      .update(websiteMenusLink)
      .set({
        order: orderCase,
        updatedAt: new Date().toISOString(),
      })
      .where(
        and(
          inArray(websiteMenusLink.id, ids),
          eq(websiteMenusLink.menuId, menu.id)
        )
      );

    revalidatePath("/dashboard/menus");
    revalidateTag("header-menus", "max");
    revalidateTag("footer-menus", "max");

    return {
      success: true,
      data: null,
      error: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function deleteMenuItem(linkId: string, menuType: MenuType) {
  if (!linkId) throw new Error("Link ID is required");
  if (!menuType) throw new Error("Menu type is required");

  const { user } = await getAuthenticatedContext();
  if (!user) throw new Error("User not found");

  const menu = await db.query.websiteMenus.findFirst({
    where: and(eq(websiteMenus.type, menuType)),
    columns: { id: true },
  });

  if (!menu) throw new Error(`${menuType} menu not found`);

  await db
    .delete(websiteMenusLink)
    .where(
      and(eq(websiteMenusLink.id, linkId), eq(websiteMenusLink.menuId, menu.id))
    );

  revalidatePath("/dashboard/menus");
  revalidateTag("header-menus", "max");
  revalidateTag("footer-menus", "max");
}

export async function toggleMenuItemVisibility(
  linkId: string,
  isVisible: boolean,
  menuType: MenuType
) {
  if (!linkId) throw new Error("Link ID is required");
  if (!menuType) throw new Error("Menu type is required");

  const { user } = await getAuthenticatedContext();
  if (!user) throw new Error("User not found");

  const menu = await db.query.websiteMenus.findFirst({
    where: and(eq(websiteMenus.type, menuType)),
    columns: { id: true },
  });

  if (!menu) throw new Error(`${menuType} menu not found`);

  await db
    .update(websiteMenusLink)
    .set({ isVisible })
    .where(
      and(eq(websiteMenusLink.id, linkId), eq(websiteMenusLink.menuId, menu.id))
    );

  revalidatePath("/dashboard/menus");
  revalidateTag("header-menus", "max");
  revalidateTag("footer-menus", "max");
}

export async function getMenuLinkTargets(
  storeId: string,
  search?: string
): Promise<LinkTargets> {
  if (!storeId) throw new Error("Store ID is required");

  const { user } = await getAuthenticatedContext();
  if (!user) throw new Error("Unauthorized");

  const searchTerm = search?.trim() ?? "";

  const [pagesResult, productsResult, collectionsResult] = await Promise.all([
    // Pages: published, not home, belonging to this store
    db.query.pages.findMany({
      where: and(eq(pages.status, "published")),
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
