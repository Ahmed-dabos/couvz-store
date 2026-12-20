"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/inputs/form-input";
import { FormTextarea } from "@/components/inputs/form-textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { GovernorateFields } from "./checkout-form.chunks";
import {
  type CheckoutFormValues,
  checkoutFormSchema,
} from "./checkout-form.dto";
import { completeCheckoutAction } from "./checkout-form.server";

export function CheckoutForm({
  onShippingCostChange,
}: {
  onShippingCostChange?: (cost: number) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      state: "",
      city: "",
      postalCode: "",
    },
  });

  const onSubmit = (data: CheckoutFormValues) => {
    startTransition(async () => {
      try {
        const result = await completeCheckoutAction(data);
        if (result.success) {
          window.location.href = `/checkout/${result.data?.orderId}`;
        } else {
          toast.error(result.error ?? "Failed to complete checkout");
        }
      } catch (error) {
        console.error(error);
        toast.error("Failed to complete checkout");
      }
    });
  };

  return (
    <div className="space-y-8">
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <h2 className="text-base font-semibold text-brand-dark">
          Shipping Information
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            control={form.control}
            label="First Name"
            name="firstName"
            placeholder="Sara"
            required
          />
          <FormInput
            control={form.control}
            label="Last Name"
            name="lastName"
            placeholder="Ahmed"
            required
          />
        </div>

        <FormInput
          control={form.control}
          label="Email Address"
          name="email"
          placeholder="sara@example.com"
          required
        />

        <FormInput
          control={form.control}
          label="Phone Number"
          name="phone"
          placeholder="+20 100 000 0000"
          required
          type="tel"
        />

        <div className="space-y-1.5" />

        <GovernorateFields
          form={form}
          onShippingCostChange={onShippingCostChange}
        />
        <FormInput
          control={form.control}
          label="Street Address"
          name="addressLine1"
          placeholder="123 Nile Street"
          required
        />

        <FormTextarea
          control={form.control}
          label="Notes"
          name="notes"
          placeholder="Notes"
        />

        <Button className="w-full h-11" disabled={isPending} type="submit">
          Complete Your Order
          {isPending && <Spinner />}
        </Button>
      </form>
    </div>
  );
}
