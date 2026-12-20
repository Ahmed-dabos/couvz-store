import { z } from "zod";
import { seoSchema } from "@/schemas";

export const collectionFormSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .regex(
      /^[a-z0-9\u0600-\u06FF-]+$/,
      "Slug can only contain letters, numbers and hyphens"
    ),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  products: z.array(z.string()).optional().nullable(),
  seo: seoSchema,
});

export type CollectionFormValues = z.infer<typeof collectionFormSchema>;
