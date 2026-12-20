import type { productOptions, products, productVariants } from "@/db/schema";

export type RawPhysicalProduct = typeof products.$inferSelect & {
  productOptions: (typeof productOptions.$inferSelect)[];
  productVariants: (typeof productVariants.$inferSelect)[];
};
