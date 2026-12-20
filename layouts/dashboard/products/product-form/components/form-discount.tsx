"use client";

import { BadgePercentIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import { FormInputGroup } from "@/components/inputs/form-input-group";
import { FormSelect } from "@/components/inputs/form-select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { ProductFormInput, ProductFormValues } from "../product-form.dto";

const STORE_CURRENCY = "EGP";

export function DiscountInput({
  form,
}: {
  form: UseFormReturn<ProductFormInput, unknown, ProductFormValues>;
}) {
  const enabled = useWatch({ control: form.control, name: "discount.enabled" });
  const discountType = useWatch({
    control: form.control,
    name: "discount.type",
  });
  const discountValue = useWatch({
    control: form.control,
    name: "discount.value",
  });
  const price = useWatch({ control: form.control, name: "price" });

  const isFree =
    price === "" || price === undefined || Number.parseFloat(price) === 0;

  if (isFree) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "border rounded-lg p-4 transition-all duration-200",
          enabled
            ? "border-primary/30 bg-primary/5"
            : "border-border/50 bg-muted/30"
        )}
      >
        {/* Toggle Header */}
        <Controller
          control={form.control}
          name="discount.enabled"
          render={({ field }) => (
            <div className="flex items-center justify-between">
              <div
                aria-hidden
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => field.onChange(!field.value)}
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                  <HugeiconsIcon
                    className={cn(
                      "transition-colors duration-200",
                      field.value ? "text-primary" : "text-muted-foreground"
                    )}
                    icon={BadgePercentIcon}
                    size={16}
                  />
                </div>
                <div>
                  <h4 className="text-sm font-medium">Discount</h4>
                  <p className="text-xs text-muted-foreground">
                    {field.value
                      ? "Discount enabled"
                      : "Click to enable discount"}
                  </p>
                </div>
              </div>
              <Switch
                checked={field.value}
                className="data-[state=checked]:bg-primary cursor-pointer"
                onCheckedChange={(checked) => field.onChange(checked)}
              />
            </div>
          )}
        />

        {/* Discount Fields */}
        <div
          className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            enabled
              ? "max-h-[500px] opacity-100 translate-y-0"
              : "max-h-0 opacity-0 -translate-y-2 pointer-events-none"
          )}
        >
          <div className="mt-4 space-y-4 pl-2 border-t border-border/50 pt-4">
            <div className="flex flex-row gap-4">
              {/* TYPE */}
              <div className="flex-1">
                <FormSelect
                  className="bg-white"
                  control={form.control}
                  label="Discount type"
                  name="discount.type"
                  options={[
                    { label: "Percentage", value: "percentage" },
                    { label: "Fixed", value: "fixed" },
                  ]}
                />
              </div>

              {/* VALUE */}
              <div className="flex-1">
                <FormInputGroup
                  addon={
                    <span className="text-muted-foreground text-xs">
                      {discountType === "percentage" ? "%" : STORE_CURRENCY}
                    </span>
                  }
                  addonAlign="inline-end"
                  className="bg-white"
                  control={form.control}
                  label={
                    discountType === "percentage" ? "Percentage" : "Amount"
                  }
                  name="discount.value"
                  placeholder={discountType === "percentage" ? "10" : "9.99"}
                  type="number"
                />
              </div>
            </div>

            {/* Info Box */}
            {discountValue !== null && discountValue! > 0 && (
              <div className="text-xs text-muted-foreground bg-white p-2 rounded-md border  transition-all duration-300 ease-in-out">
                {discountType === "percentage"
                  ? `Customers pay about ${Math.max(0, 100 - (discountValue || 0))}% of the listed price (${STORE_CURRENCY}).`
                  : `Fixed discount of ${discountValue} ${STORE_CURRENCY} off the listed price.`}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
