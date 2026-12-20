import z from "zod";
import { POPUP_DESIGN_TYPES } from "@/db/constants";
import { formatLabel } from "@/lib/utils";

export const popupFormSchema = z
  .object({
    title: z
      .string()
      .min(1, { message: "Title is required" })
      .max(255, { message: "Title must be less than 255 characters" }),
    content: z.string().min(1, { message: "Content is required" }),
    designType: z.enum(POPUP_DESIGN_TYPES),

    image: z.string().optional(),
    button: z
      .object({
        text: z.string().optional(),
        url: z.union([z.string().url(), z.literal("")]).optional(),
      })
      .optional(),
    popupColor: z.string().optional(),
    textColor: z.string().optional(),
    buttonColor: z.string().optional(),
    buttonTextColor: z.string().optional(),
    displayDelay: z.coerce
      .number()
      .max(60, { message: "Display delay must be less than 60 seconds" })
      .optional(),
    displayFrequency: z.enum(["once_per_session", "once_per_day", "always"]),
    showCountdown: z.boolean(),
    limitDateRange: z.boolean().optional(),
    startDate: z.date().nullish(),
    endDate: z.date().nullish(),
  })
  .refine(
    (data) => {
      if (data.limitDateRange && data.startDate && data.endDate) {
        return data.endDate > data.startDate;
      }
      return true;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    }
  );

export type PopupFormValues = z.infer<typeof popupFormSchema>;

export const POPUP_FORM_DESIGN_TYPES = POPUP_DESIGN_TYPES.map((value) => ({
  label: formatLabel(value),
  value,
}));

export const POPUP_DISPLAY_FREQUENCY_OPTIONS = [
  { label: "Once per session", value: "once_per_session" },
  { label: "Once per day", value: "once_per_day" },
  { label: "Always show", value: "always" },
];
