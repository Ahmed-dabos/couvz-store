import type { ProductFormValues, VariantOption } from "./product-form.dto";
import type { RawPhysicalProduct } from "./product-form.types";

/**
 * Generate all possible variant combinations from options
 * Example: Color[Red,Blue] + Size[lg,md] = 4 combinations
 */
export const generateAllCombinations = (
  options: VariantOption[]
): Record<string, string>[] => {
  if (options.length === 0) return [];

  const combinations: Record<string, string>[] = [];

  const generate = (
    optionIndex: number,
    currentCombo: Record<string, string>
  ) => {
    if (optionIndex === options.length) {
      combinations.push({ ...currentCombo });
      return;
    }

    const option = options[optionIndex];
    if (option && option.type && option.values) {
      for (const value of option.values) {
        if (value) {
          currentCombo[option.type] = value;
          generate(optionIndex + 1, currentCombo);
        }
      }
    }
  };

  generate(0, {});
  return combinations;
};

/**
 * Generate variant title from combination
 * Example: { "Color": "Red", "Size": "lg" } → "Red / lg"
 */
export const generateVariantTitle = (
  combination: Record<string, string>
): string => {
  return Object.values(combination).join(" / ");
};

export function transformPhysicalProductData(
  data: RawPhysicalProduct
): ProductFormValues {
  // Transform productOptions to variants.options format
  const transformedOptions =
    data.productOptions?.map((option) => ({
      type: option.name,
      values: option.values as string[],
    })) || [];

  // Transform productVariants to variants.variants (flat) format
  const transformedVariants: any[] = [];

  if (data.productVariants && data.productVariants.length > 0) {
    for (const variant of data.productVariants) {
      // Create combination object from the flat database fields
      const combination: Record<string, string> = {};

      if (variant.option1)
        combination[transformedOptions[0]?.type || "option1"] = variant.option1;
      if (variant.option2)
        combination[transformedOptions[1]?.type || "option2"] = variant.option2;
      if (variant.option3)
        combination[transformedOptions[2]?.type || "option3"] = variant.option3;

      // Create title from combination
      const title = Object.values(combination).join(" / ");

      transformedVariants.push({
        id: variant.id,
        combination,
        title,
        price: variant.price ? Number(variant.price) : 0,
        stock: variant.stock ? Number(variant.stock) : 0,
        image: variant.imageUrl ? variant.imageUrl : null,

        sku: variant.sku || undefined,
        barcode: variant.barcode || undefined,
        lowStockThreshold: variant.lowStockThreshold
          ? Number(variant.lowStockThreshold)
          : 0,
        discountPrice: variant.discountPrice
          ? Number(variant.discountPrice)
          : 0,

        isActive: true,
      });
    }
  }

  return {
    name: data.name,
    description: data.description || "",
    excerpt: data.excerpt || "",
    images: data.images ? data.images : [],
    isFeatured: data.isFeatured,
    slug: data.slug,

    price: data.price ? data.price : "0",

    stock: data.stock?.toString() ?? "0",
    lowStockThreshold: data.lowStockThreshold?.toString() ?? "0",

    // Variants structure - simplified flat structure
    variants: {
      options: transformedOptions,
      variants: transformedVariants,
    },

    discount: {
      enabled: data?.discount?.enabled ?? false,
      value: data?.discount?.value || null,
      type: data?.discount?.type || "percentage",
    },
    seo: {
      metaTitle: data?.seo?.metaTitle || undefined,
      metaDescription: data?.seo?.metaDescription || undefined,
      opengraph: data?.seo?.opengraph || undefined,
    },
  };
}
