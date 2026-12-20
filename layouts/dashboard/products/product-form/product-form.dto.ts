import { z } from "zod";
import { seoSchema } from "@/schemas";

// Product option schema (Color, Size, Weight, etc.)
const variantOptionSchema = z.object({
  type: z.string().min(1, "Option type is required"),
  values: z
    .array(z.string().min(1, "Option value is required"))
    .min(1, "At least one value is required")
    .refine((values) => {
      const uniqueValues = new Set(values.map((v) => v.toLowerCase().trim()));
      return uniqueValues.size === values.length;
    }, "Values must be unique"),
});

const variantCombinationSchema = z
  .object({
    id: z.string().optional(),

    combination: z.record(z.string().min(1), z.string().min(1)),

    // Variant data
    price: z.coerce.number().optional().nullable(),
    discountPrice: z.coerce.number().optional().nullable(),
    stock: z.coerce.number().min(0, "Stock cannot be negative"),
    sku: z.string().max(100).optional(),
    barcode: z.string().max(50).optional(),
    lowStockThreshold: z.coerce.number().min(0).optional(),
    image: z.string().optional().nullable(),
    isActive: z.boolean().default(true),

    title: z.string().optional(),
  })
  .refine(
    (data) => {
      if (
        data.discountPrice &&
        data.price &&
        data.discountPrice >= data.price
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Discount price must be less than regular price",
      path: ["discountPrice"],
    }
  );

export const productFormSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .regex(
      /^[a-z0-9\u0600-\u06FF-]+$/,
      "Slug can only contain letters, numbers and hyphens"
    ),
  excerpt: z.string().optional(),
  description: z.string().optional(),
  price: z.string().min(1, { message: "Price is required" }),
  discount: z
    .object({
      enabled: z.boolean().default(false),
      type: z.enum(["percentage", "fixed"]).default("percentage"),
      value: z.number().nullable().default(null),
    })
    .superRefine((data, ctx) => {
      if (!data.enabled) return;

      if (data.value === null) {
        ctx.addIssue({
          code: "custom",
          message: "Discount value is required",
          path: ["value"],
        });
        return;
      }

      if (data.value < 0) {
        ctx.addIssue({
          code: "custom",
          message: "Discount must be positive",
          path: ["value"],
        });
        return;
      }

      if (data.type === "percentage" && (data.value < 1 || data.value > 100)) {
        ctx.addIssue({
          code: "custom",
          message: "Discount must be between 1 and 100",
          path: ["value"],
        });
      }
    }),

  stock: z.string().optional(),
  lowStockThreshold: z.string().optional(),
  isFeatured: z.boolean(),
  images: z.array(z.string()),
  // Variants schema - simplified flat structure only
  variants: z
    .object({
      // Product options definitions
      options: z
        .array(variantOptionSchema)
        .max(3, "Maximum three options are allowed")
        .refine((options) => {
          const optionTypes = options.map((opt) => opt.type.toLowerCase());
          const uniqueTypes = new Set(optionTypes);
          return uniqueTypes.size === optionTypes.length;
        }, "Option types must be unique"),

      // Flat structure for database (what gets saved)
      variants: z.array(variantCombinationSchema).optional(),
    })
    .optional()
    .superRefine((data, ctx) => {
      if (!data) return;

      if (data.variants?.length) {
        const combinations = data.variants.map((v) =>
          JSON.stringify(v.combination)
        );
        if (new Set(combinations).size !== combinations.length) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "All variants must have unique combinations",
            path: ["variants"],
          });
        }
      }

      if (data.variants?.length && data.options?.length) {
        const validOptions = new Map(
          data.options.map((opt) => [opt.type, new Set(opt.values)])
        );

        const hasInvalidValues = data.variants.some((variant) =>
          Object.entries(variant.combination).some(
            ([optionType, optionValue]) => {
              const validValues = validOptions.get(optionType);
              return !(validValues && validValues.has(optionValue));
            }
          )
        );
        if (hasInvalidValues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Variants contain invalid option values",
            path: ["variants"],
          });
        }

        const requiredOptions = data.options.map((opt) => opt.type);
        const missingOptions = data.variants.some((variant) => {
          const variantOptions = Object.keys(variant.combination);
          return !requiredOptions.every((reqOpt) =>
            variantOptions.includes(reqOpt)
          );
        });
        if (missingOptions) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "All variants must have values for all options",
            path: ["variants"],
          });
        }
      }
    }),

  seo: seoSchema,
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductFormInput = z.input<typeof productFormSchema>;
export type VariantOption = z.infer<typeof variantOptionSchema>;
export type VariantCombination = z.infer<typeof variantCombinationSchema>;
