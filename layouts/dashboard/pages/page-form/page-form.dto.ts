import { z } from "zod";
import { seoSchema } from "@/schemas";

export const pageFormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  slug: z.string().min(1, { message: "Slug is required" }),
  body: z.string().min(1, { message: "Content is required" }),
  image: z.string().nullable().optional(),
  seo: seoSchema,
  status: z.enum(["draft", "published", "archived"]),
  parentId: z.string().nullable().optional(),
});

export type PageFormValues = z.infer<typeof pageFormSchema>;
