"use server";

import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { platformPopups } from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";
import { type PopupFormValues, popupFormSchema } from "./popup.dto";

export async function addPopupAction({
  formData,
}: {
  formData: PopupFormValues;
}) {
  try {
    const { user } = await getAuthenticatedContext();

    if (!user) {
      throw new Error("User not authenticated");
    }

    const validatedData = popupFormSchema.parse(formData);

    const payload = {
      designType: validatedData.designType,
      title: validatedData.title,
      content: validatedData.content,
      image: validatedData.image,
      button: validatedData.button,
      styles: {
        textColor: validatedData.textColor,
        buttonColor: validatedData.buttonColor,
        backgroundColor: validatedData.popupColor,
        buttonTextColor: validatedData.buttonTextColor,
      },
      displayDelay: validatedData.displayDelay,
      displayFrequency: validatedData.displayFrequency,
      metadata: {
        countdown: validatedData.showCountdown ?? false,
      },
      startDate: validatedData.startDate?.toISOString() ?? null,
      endDate: validatedData.endDate?.toISOString() ?? null,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const [popup] = await db.insert(platformPopups).values(payload).returning();

    if (!popup) {
      throw new Error("Failed to add the popup");
    }
    revalidateTag("popups", "max");

    return { success: true, data: popup, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function editPopupAction({
  popupId,
  formData,
}: {
  popupId: string;
  formData: PopupFormValues;
}) {
  try {
    if (!popupId) {
      throw new Error("Popup ID is required");
    }

    const { user } = await getAuthenticatedContext();

    if (!user) {
      throw new Error("User not authenticated");
    }

    const validatedData = popupFormSchema.parse(formData);

    const payload = {
      designType: validatedData.designType,
      title: validatedData.title,
      content: validatedData.content,
      image: validatedData.image,
      button: validatedData.button,
      styles: {
        textColor: validatedData.textColor,
        buttonColor: validatedData.buttonColor,
        backgroundColor: validatedData.popupColor,
        buttonTextColor: validatedData.buttonTextColor,
      },
      displayDelay: validatedData.displayDelay,
      displayFrequency: validatedData.displayFrequency,
      metadata: {
        countdown: validatedData.showCountdown ?? false,
      },
      startDate: validatedData.startDate?.toISOString() ?? null,
      endDate: validatedData.endDate?.toISOString() ?? null,
      updatedAt: new Date().toISOString(),
      updatedBy: user.id,
    };

    const [popup] = await db
      .update(platformPopups)
      .set(payload)
      .where(eq(platformPopups.id, popupId))
      .returning();

    if (!popup) {
      throw new Error("Failed to update the popup");
    }

    revalidateTag("popups", "max");

    return { success: true, data: popup, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
