"use server";

import { and, count, desc, eq, inArray, type SQL } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { orders, returnRequests } from "@/db/schema";
import { handleServerActionError } from "@/lib/helpers";
import {
  type ReturnRequestFormValues,
  returnRequestFormSchema,
} from "./return-request-form.dto";

export async function submitReturnRequestAction(
  formData: ReturnRequestFormValues
) {
  try {
    const validatedFields = returnRequestFormSchema.parse(formData);
    const order = await db.query.orders.findFirst({
      where: eq(orders.orderNumber, validatedFields.orderNumber),
      columns: { id: true },
    });

    await db.insert(returnRequests).values({
      orderNumber: validatedFields.orderNumber,
      orderId: order?.id ?? null,
      type: validatedFields.type,
      reason: validatedFields.reason,
      customerName: validatedFields.customerName,
      customerEmail: validatedFields.customerEmail,
      customerNote: validatedFields.customerNote || null,
      images: [],
    });

    return { success: true, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function getReturnRequests(
  page: number,
  limit: number,
  filters?: { status?: string[] }
) {
  const offset = (page - 1) * limit;
  const conditions: SQL[] = [];

  if (filters?.status?.length) {
    conditions.push(
      inArray(
        returnRequests.status,
        filters.status as (
          | "pending"
          | "approved"
          | "rejected"
          | "completed"
          | "canceled"
        )[]
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [countResult, rows] = await Promise.all([
    db.select({ value: count() }).from(returnRequests).where(where),
    db.query.returnRequests.findMany({
      ...(where ? { where } : {}),
      limit,
      offset,
      orderBy: desc(returnRequests.createdAt),
    }),
  ]);

  return {
    data: rows,
    total: countResult[0]?.value ?? 0,
  };
}

export async function updateReturnRequestStatusAction(
  id: string,
  status: "pending" | "approved" | "rejected" | "completed" | "canceled",
  adminNote?: string
) {
  try {
    await db
      .update(returnRequests)
      .set({
        status,
        adminNote: adminNote ?? undefined,
        resolvedAt:
          status === "approved" ||
          status === "rejected" ||
          status === "completed"
            ? new Date().toISOString()
            : null,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(returnRequests.id, id));

    revalidatePath("/dashboard/return-requests");
    return { success: true, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
