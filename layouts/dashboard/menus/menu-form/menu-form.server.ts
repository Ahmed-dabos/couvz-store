"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { websiteMenusLink } from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";
import type { MenuType } from "../menus.types";
import { type AddMenuLinkSchema, addMenuLinkSchema } from "./menu-form.dto";

export async function submitMenuLink({
  menuLink,
  menuId,
  menuType,
}: {
  menuLink: AddMenuLinkSchema;
  menuId: string;
  menuType: MenuType;
}) {
  try {
    if (!menuType) throw new Error("Menu type is required");

    const { user } = await getAuthenticatedContext();
    if (!user) throw new Error("User not found");

    const validatedData = addMenuLinkSchema.parse(menuLink);

    if (validatedData.id) {
      await db
        .update(websiteMenusLink)
        .set({
          name: validatedData.name,
          url: validatedData.url,
          isVisible: validatedData.isVisible,
          newTab: validatedData.newTab,
          parentId: validatedData.parentId ?? null,
        })
        .where(eq(websiteMenusLink.id, validatedData.id));

      revalidatePath("/dashboard/menus");
      revalidateTag("header-menus", "max");
      revalidateTag("footer-menus", "max");

      return {
        success: true,
        data: validatedData.id,
        error: null,
      };
    }

    const [assignMenuLink] = await db
      .insert(websiteMenusLink)
      .values({
        menuId,
        name: validatedData.name,
        url: validatedData.url,
        order: validatedData.order ?? 0,
        isVisible: validatedData.isVisible,
        newTab: validatedData.newTab,
        parentId: validatedData.parentId ?? null,
      })
      .returning({ id: websiteMenusLink.id });

    revalidatePath("/dashboard/menus");
    revalidateTag("header-menus", "max");
    revalidateTag("footer-menus", "max");

    return {
      success: true,
      data: assignMenuLink?.id,
      error: null,
    };
  } catch (error) {
    return handleServerActionError(error);
  }
}
