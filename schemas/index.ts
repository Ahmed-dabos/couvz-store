import { z } from "zod";
export const seoSchema = z
  .object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    opengraph: z.string().optional(),
  })
  .optional();
