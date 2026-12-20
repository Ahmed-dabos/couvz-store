import { useCallback, useEffect, useMemo, useState } from "react";
import type { SingleProduct } from "@/db/types/models.types";

export type SelectedOptions = Record<string, string>;

export interface VariantPricing {
  currentPrice: number;
  originalPrice: number;
  hasDiscount: boolean;
  discountPercentage: number;
}

/** Single source of truth for variant price calculation. Use in ProductCurrentPrice and AddToCartButton. */
export function getVariantPricing(
  product: SingleProduct,
  selectedVariant: VariantCombination | null
): VariantPricing {
  const basePrice = Number(product.price);
  const additionalPrice = Number(
    selectedVariant?.discountPrice || selectedVariant?.price || 0
  );
  const currentPrice = basePrice + additionalPrice;
  const originalPrice = basePrice + Number(selectedVariant?.price || 0);
  const hasDiscount = !!selectedVariant?.discountPrice;
  const discountPercentage = hasDiscount
    ? Math.round(
        ((Number(originalPrice) - Number(currentPrice)) /
          Number(originalPrice)) *
          100
      )
    : 0;
  return {
    currentPrice,
    originalPrice,
    hasDiscount,
    discountPercentage,
  };
}

export type VariantCombination = {
  id: string;
  title: string;
  price: string;
  stock: number;
  isAvailable: boolean;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  imageUrl: string | null;
  sku: string | null;
  discountPrice: string;
};

export interface UseProductVariantsReturn {
  selectedOptions: SelectedOptions;
  selectedVariant: VariantCombination | null;
  variantCombinations: VariantCombination[];
  productOptions: SingleProduct["productOptions"];
  isOptionValueAvailable: (optionName: string, value: string) => boolean;
  handleOptionSelect: (optionName: string, value: string) => void;
  setSelectedOptions: React.Dispatch<React.SetStateAction<SelectedOptions>>;
}

export function useProductVariants(
  product: SingleProduct
): UseProductVariantsReturn {
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({});

  const productOptions = product.productOptions || [];
  const productVariants = product.productVariants || [];

  // Create variant combinations from the database variants
  const variantCombinations: VariantCombination[] = useMemo(() => {
    return productVariants.map((variant) => ({
      id: variant.id,
      title: variant.title,
      price: variant.price,
      stock: variant.stock || 0,
      isAvailable: (variant.stock || 0) > 0,
      option1: variant.option1,
      option2: variant.option2,
      option3: variant.option3,
      imageUrl: variant.imageUrl,
      sku: variant.sku,
      discountPrice: variant.discountPrice,
    }));
  }, [productVariants]);

  // Get currently selected variant based on selected options
  const selectedVariant = useMemo(() => {
    if (Object.keys(selectedOptions).length === 0) {
      return variantCombinations[0] || null;
    }

    return (
      variantCombinations.find((variant) => {
        const optionKeys = productOptions.map(
          (_, index) => `option${index + 1}`
        );

        return optionKeys.every((optionKey, index) => {
          const optionName = productOptions[index]?.name;
          if (!optionName) return true;

          const selectedValue = selectedOptions[optionName];
          const variantValue = variant[optionKey as keyof VariantCombination];

          return !selectedValue || selectedValue === variantValue;
        });
      }) || null
    );
  }, [selectedOptions, variantCombinations, productOptions]);

  // Check if a specific option value is available for selection
  const isOptionValueAvailable = useCallback(
    (optionName: string, value: string) => {
      const otherSelectedOptions = { ...selectedOptions };
      delete otherSelectedOptions[optionName];

      const tempSelected = { ...otherSelectedOptions, [optionName]: value };

      return variantCombinations.some((variant) => {
        const optionKeys = productOptions.map(
          (_, index) => `option${index + 1}`
        );

        const matches = optionKeys.every((optionKey, index) => {
          const currentOptionName = productOptions[index]?.name;
          if (!currentOptionName) return true;

          const selectedValue = tempSelected[currentOptionName];
          const variantValue = variant[optionKey as keyof VariantCombination];

          return !selectedValue || selectedValue === variantValue;
        });

        return matches && variant.isAvailable;
      });
    },
    [selectedOptions, variantCombinations, productOptions]
  );

  const handleOptionSelect = useCallback(
    (optionName: string, value: string) => {
      setSelectedOptions((prev) => ({
        ...prev,
        [optionName]: value,
      }));
    },
    []
  );

  // Auto-select first available option for each product option
  useEffect(() => {
    if (
      productOptions.length > 0 &&
      Object.keys(selectedOptions).length === 0
    ) {
      const defaultOptions: SelectedOptions = {};

      for (const option of productOptions) {
        // Find first available value for this option
        const firstAvailableValue = option.values.find((value) => {
          return variantCombinations.some((variant) => {
            const optionIndex = productOptions.findIndex(
              (opt) => opt.name === option.name
            );
            const optionKey =
              `option${optionIndex + 1}` as keyof VariantCombination;
            return variant[optionKey] === value && variant.isAvailable;
          });
        });

        if (firstAvailableValue) {
          defaultOptions[option.name] = firstAvailableValue;
        }
      }

      if (Object.keys(defaultOptions).length > 0) {
        setSelectedOptions(defaultOptions);
      }
    }
  }, [productOptions, variantCombinations, selectedOptions]);

  return {
    selectedOptions,
    selectedVariant,
    variantCombinations,
    productOptions,
    isOptionValueAvailable,
    handleOptionSelect,
    setSelectedOptions,
  };
}
