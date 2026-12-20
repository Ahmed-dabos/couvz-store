import { z } from "zod";

export const bannerFormSchema = z.object({
  content: z.string().min(1, { message: "Content is required" }),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
  linkUrl: z
    .string()
    .optional()
    .refine((val) => !val || val === "" || /^https?:\/\/.+/.test(val), {
      message: "Invalid URL",
    }),
  icon: z.string().optional().nullable(),
  isDismissible: z.boolean(),
});

export type BannerFormValues = z.infer<typeof bannerFormSchema>;
