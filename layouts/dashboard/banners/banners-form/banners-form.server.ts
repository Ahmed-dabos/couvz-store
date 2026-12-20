"use server";

import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { platformBanners } from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";
import type { BannerFormValues } from "./banners-form.dto";
import { bannerFormSchema } from "./banners-form.dto";

export async function addBannerAction(data: BannerFormValues) {
  try {
    const { user } = await getAuthenticatedContext();
    const validatedValues = bannerFormSchema.parse(data);

    const [banner] = await db
      .insert(platformBanners)
      .values({
        content: validatedValues.content,
        icon: validatedValues.icon ?? null,
        linkUrl: validatedValues.linkUrl || null,
        backgroundColor: validatedValues.backgroundColor ?? "#7B57FC",
        textColor: validatedValues.textColor ?? "#FFFFFF",
        isDismissible: validatedValues.isDismissible,
        createdBy: user?.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: "published",
      })
      .returning();

    if (!banner) {
      throw new Error("Failed to add the banner");
    }

    revalidateTag("banners", "max");

    return { success: true, data: banner, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function updateBannerAction({
  data,
  bannerId,
}: {
  data: BannerFormValues;
  bannerId: string;
}) {
  try {
    const { user } = await getAuthenticatedContext();
    const validatedValues = bannerFormSchema.parse(data);

    const [banner] = await db
      .update(platformBanners)
      .set({
        content: validatedValues.content,
        icon: validatedValues.icon ?? null,
        linkUrl: validatedValues.linkUrl || null,
        backgroundColor: validatedValues.backgroundColor ?? "#7B57FC",
        textColor: validatedValues.textColor ?? "#FFFFFF",
        isDismissible: validatedValues.isDismissible,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.id,
      })
      .where(eq(platformBanners.id, bannerId))
      .returning();

    if (!banner) {
      throw new Error("Failed to update the banner");
    }

    revalidateTag("banners", "max");

    return { success: true, data: banner, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
