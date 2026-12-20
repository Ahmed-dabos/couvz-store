"use client";

import { useEffect } from "react";
import { type UseFormReturn, useWatch } from "react-hook-form";
import { FormInput } from "@/components/inputs/form-input";
import { FormSelect } from "@/components/inputs/form-select";
import governorates from "../egypt-governorates.json";
import type { CheckoutFormValues } from "./checkout-form.dto";

export const GOVERNORATES = governorates;

export function getShippingCost(iso2: string): number {
  return GOVERNORATES.find((g) => g.iso2 === iso2)?.shippingCost ?? 70;
}

export function GovernorateFields({
  form,
  onShippingCostChange,
}: {
  form: UseFormReturn<CheckoutFormValues>;
  onShippingCostChange?: (cost: number) => void;
}) {
  const state = useWatch({
    control: form.control,
    name: "state",
    defaultValue: "",
  });

  useEffect(() => {
    if (!state) return;
    const cost = getShippingCost(state);
    onShippingCostChange?.(cost);
  }, [state, onShippingCostChange]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <FormSelect
        control={form.control}
        label="Governorate"
        name="state"
        options={GOVERNORATES.map((g) => ({
          label: `${g.native} — ${g.name}`,
          value: g.iso2,
        }))}
        placeholder="Select governorate"
        required
      />
      <FormInput
        control={form.control}
        label="City"
        name="city"
        placeholder="e.g. Nasr City"
        required
      />
      <FormInput
        control={form.control}
        label="Postal Code"
        name="postalCode"
        placeholder="11511"
        required
      />
    </div>
  );
}
