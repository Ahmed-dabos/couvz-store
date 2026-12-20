import { z } from "zod";

export const returnRequestFormSchema = z.object({
  orderNumber: z.coerce
    .number()
    .int()
    .min(1, "Please enter a valid order number"),
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email(),
  type: z.enum(["return", "exchange"]),
  reason: z.enum([
    "damaged",
    "wrong_item",
    "not_as_described",
    "changed_mind",
    "missing_parts",
    "other",
  ]),
  customerNote: z.string().optional(),
});

export type ReturnRequestFormValues = z.infer<typeof returnRequestFormSchema>;
export type ReturnRequestFormInput = z.input<typeof returnRequestFormSchema>;
