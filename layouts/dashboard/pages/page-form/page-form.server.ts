"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { type PageFormValues, pageFormSchema } from "./page-form.dto";

export async function createPageAction(formData: PageFormValues) {
  try {
    const { user } = await getAuthenticatedContext();

    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const validatedFields = pageFormSchema.parse(formData);

    const payload = {
      ...validatedFields,
      userId: user.id,
      createdAt: new Date().toISOString(),
    };

    const [page] = await db.insert(pages).values(payload).returning();

    if (!page) {
      throw new Error("Failed to create page");
    }

    revalidatePath(`/${page.slug}`);

    return { success: true, data: page, error: null };
  } catch (error) {
    return { success: false, error: `Failed to create page:${error}` };
  }
}

export async function updatePageAction(formData: PageFormValues, id: string) {
  try {
    const { user } = await getAuthenticatedContext();

    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const validatedFields = pageFormSchema.parse(formData);

    const payload = {
      ...validatedFields,
      userId: user.id,
      updatedAt: new Date().toISOString(),
    };

    const [page] = await db
      .update(pages)
      .set(payload)
      .where(eq(pages.id, id))
      .returning();

    if (!page) {
      throw new Error("page not found");
    }
    revalidatePath(`/${page.slug}`);

    return { success: true, data: page, error: null };
  } catch (error) {
    return { success: false, error: `Failed to create page:${error}` };
  }
}
