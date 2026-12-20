import { z } from "zod";

export const addMenuLinkSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, { message: "Name must be at least 3 characters" }),
  url: z.string().refine((val) => val.trim() !== "", {
    message: "URL is required",
  }),
  urlType: z
    .enum(["newPage", "internalPage", "externalPage"])
    .default("internalPage"),
  isVisible: z.boolean().default(true),
  newTab: z.boolean().default(false),
  order: z.number().optional(),
  parentId: z
    .string()
    .nullable()
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
});

export type AddMenuLinkSchema = z.infer<typeof addMenuLinkSchema>;

export type AddMenuLinkFormInput = z.input<typeof addMenuLinkSchema>;
