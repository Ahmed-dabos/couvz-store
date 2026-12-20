"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProductVariantContext } from "../product-variant-context";
import { AddToCartButton } from "./add-to-cart";
import { BuyNowButton } from "./buy-now";

export function VariantSelector() {
  const {
    productOptions,
    isOptionValueAvailable,
    handleOptionSelect,
    selectedOptions,
  } = useProductVariantContext();
  const [quantity, setQuantity] = useState(1);

  if (productOptions?.length === 0) {
    return (
      <div className="space-y-6">
        <AddToCartButton onQuantityChange={setQuantity} quantity={quantity} />
        <BuyNowButton quantity={quantity} />
      </div>
    );
  }

  return (
    <div
      aria-label="Product variant options"
      className="space-y-6"
      role="group"
    >
      {/* Variant Options */}
      {productOptions
        ?.sort((a, b) => (a.position || 0) - (b.position || 0))
        .map((option) => {
          const selectedValue = selectedOptions[option.name];

          return (
            <div className="space-y-3" key={option.id}>
              <div className="flex items-center justify-between">
                <label
                  className="text-base font-medium text-gray-900 dark:text-gray-100"
                  htmlFor={`option-${option.id}-label`}
                >
                  {option.name}
                </label>
              </div>

              <div
                aria-labelledby={`option-${option.id}-label`}
                className="flex flex-wrap gap-2"
                role="radiogroup"
              >
                {option.values.map((value: string) => {
                  const isSelected = selectedValue === value;
                  const isAvailable = isOptionValueAvailable(
                    option.name,
                    value
                  );

                  return (
                    <Button
                      aria-checked={isSelected}
                      aria-describedby={
                        isAvailable
                          ? undefined
                          : `${option.id}-${value}-unavailable`
                      }
                      aria-disabled={!isAvailable}
                      className={cn(
                        "relative transition-all duration-200 text-sm rounded-sm w-16",
                        isSelected && "border-primary text-white bg-primary",
                        !isAvailable && "opacity-50 cursor-not-allowed"
                      )}
                      disabled={!isAvailable}
                      key={`${option.id}-${value}`}
                      onClick={() =>
                        isAvailable && handleOptionSelect(option.name, value)
                      }
                      role="radio"
                      title={`${option.name} ${value}${
                        isAvailable ? "" : " (Out of Stock)"
                      }`}
                      variant="outline"
                    >
                      <span className={cn(!isAvailable && "line-through")}>
                        {value}
                      </span>
                      {!isAvailable && (
                        <span
                          className="sr-only"
                          id={`${option.id}-${value}-unavailable`}
                        >
                          Out of stock
                        </span>
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          );
        })}

      {/* Add to Cart Section */}
      <AddToCartButton onQuantityChange={setQuantity} quantity={quantity} />
      <BuyNowButton quantity={quantity} />
    </div>
  );
}
