import { and, asc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { unstable_cache as NextCache } from "next/cache";
import { db } from "@/db";
import {
  platformBanners,
  platformPopups,
  websiteMenus,
  websiteMenusLink,
} from "@/db/schema";
import type { MenuLink } from "@/db/types/models.types";

export interface NavigationItem extends MenuLink {
  dropdownItems?: NavigationItem[];
  hasDropdown?: boolean;
  isActive?: boolean;
}

export const getHeaderMenus = NextCache(
  async () => {
    const menus = await db.query.websiteMenus.findFirst({
      where: and(
        eq(websiteMenus.type, "header"),
        eq(websiteMenus.isActive, true)
      ),
      with: {
        links: {
          orderBy: [asc(websiteMenusLink.order)],
        },
      },
    });

    const menuLinks = menus?.links ?? [];
    const parentItems = menuLinks.filter((item: MenuLink) => !item.parentId);
    const childItems = menuLinks.filter((item: MenuLink) => item.parentId);

    return parentItems.map((parent: MenuLink): NavigationItem => {
      const children = childItems.filter(
        (child: MenuLink) => child.parentId === parent.id
      );
      return {
        ...parent,
        dropdownItems: children.length > 0 ? children : undefined,
        hasDropdown: children.length > 0,
        isActive: false,
      };
    });
  },
  ["header-menus"],
  {
    tags: ["header-menus"],
    revalidate: 3600,
  }
);

export const getFooterMenus = NextCache(
  async () => {
    const menus = await db.query.websiteMenus.findFirst({
      where: and(
        eq(websiteMenus.type, "footer"),
        eq(websiteMenus.isActive, true)
      ),
      with: {
        links: {
          where: and(
            eq(websiteMenusLink.isVisible, true),
            isNull(websiteMenusLink.parentId)
          ),
          orderBy: [asc(websiteMenusLink.order)],
        },
      },
    });

    return menus?.links ?? [];
  },
  ["footer-menus"],
  {
    tags: ["footer-menus"],
    revalidate: 3600,
  }
);

export const getPopupAction = NextCache(
  async () => {
    const now = new Date().toISOString();
    const popup = await db.query.platformPopups.findFirst({
      where: and(
        eq(platformBanners.status, "published"),
        or(
          sql`${platformBanners.startDate} IS NULL`,
          lte(platformBanners.startDate, now)
        ),
        or(
          sql`${platformBanners.endDate} IS NULL`,
          gte(platformBanners.endDate, now)
        )
      ),
    });
    return popup;
  },
  ["popups"],
  {
    tags: ["popups"],
    revalidate: 3600,
  }
);

export const getBannersAction = NextCache(
  async () => {
    const now = new Date().toISOString();
    const banners = await db.query.platformBanners.findMany({
      where: and(
        eq(platformBanners.status, "published"),
        or(
          sql`${platformBanners.startDate} IS NULL`,
          lte(platformBanners.startDate, now)
        ),
        or(
          sql`${platformBanners.endDate} IS NULL`,
          gte(platformBanners.endDate, now)
        )
      ),
    });
    return banners;
  },
  ["banners"],
  {
    tags: ["banners"],
    revalidate: 3600,
  }
);

export const getPopupsAction = NextCache(
  async () => {
    const now = new Date().toISOString();
    const popups = await db.query.platformPopups.findMany({
      where: and(
        eq(platformPopups.status, "published"),
        or(
          sql`${platformPopups.startDate} IS NULL`,
          lte(platformPopups.startDate, now)
        ),
        or(
          sql`${platformPopups.endDate} IS NULL`,
          gte(platformPopups.endDate, now)
        )
      ),
    });
    return popups;
  },
  ["popups"],
  {
    tags: ["popups"],
    revalidate: 3600,
  }
);
