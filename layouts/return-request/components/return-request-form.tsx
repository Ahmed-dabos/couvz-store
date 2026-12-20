"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/inputs/form-input";
import { FormSelect } from "@/components/inputs/form-select";
import { FormTextarea } from "@/components/inputs/form-textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { submitReturnRequestAction } from "./return-request.server";
import {
  type ReturnRequestFormInput,
  type ReturnRequestFormValues,
  returnRequestFormSchema,
} from "./return-request-form.dto";

const FORM_ID = "return-request";

export function ReturnRequestForm() {
  const [isPending, startTransition] = useTransition();
  const [isSubmitSuccessful, setIsSubmitSuccessful] = useState(false);

  const form = useForm<
    ReturnRequestFormInput,
    unknown,
    ReturnRequestFormValues
  >({
    resolver: zodResolver(returnRequestFormSchema),
  });

  const onSubmit = (data: ReturnRequestFormValues) => {
    startTransition(async () => {
      const res = await submitReturnRequestAction(data);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      setIsSubmitSuccessful(true);
    });
  };

  if (isSubmitSuccessful) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
          <svg
            aria-hidden
            className="text-primary"
            fill="none"
            height="28"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            width="28"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="font-heading text-xl font-bold">Request Submitted!</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          We've received your request and will review it within 2–3 business
          days. Check your email for updates.
        </p>
        <button
          className="text-sm text-primary underline underline-offset-4"
          onClick={() => {
            setIsSubmitSuccessful(false);
            form.reset();
          }}
          type="button"
        >
          Submit another request
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <h2 className="text-lg font-semibold">Request Details</h2>

      <FormInput
        control={form.control}
        formId={FORM_ID}
        label="Order Number"
        name="orderNumber"
        placeholder="e.g. 1042"
        required
        type="number"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          control={form.control}
          formId={FORM_ID}
          label="Full Name"
          name="customerName"
          placeholder="Sara Ahmed"
          required
        />
        <FormInput
          control={form.control}
          formId={FORM_ID}
          label="Email Address"
          name="customerEmail"
          placeholder="sara@example.com"
          required
          type="email"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect
          control={form.control}
          formId={FORM_ID}
          label="Request Type"
          name="type"
          options={[
            { label: "Return for refund", value: "return" },
            { label: "Exchange for another item", value: "exchange" },
          ]}
          placeholder="Select type…"
          required
        />
        <FormSelect
          control={form.control}
          formId={FORM_ID}
          label="Reason"
          name="reason"
          options={[
            { label: "Item is damaged", value: "damaged" },
            { label: "Wrong item received", value: "wrong_item" },
            { label: "Not as described", value: "not_as_described" },
            { label: "Changed my mind", value: "changed_mind" },
            { label: "Missing parts", value: "missing_parts" },
            { label: "Other", value: "other" },
          ]}
          placeholder="Select reason…"
          required
        />
      </div>

      <FormTextarea
        control={form.control}
        formId={FORM_ID}
        label="Additional Notes"
        name="customerNote"
        placeholder="Describe the issue in detail…"
        rows={4}
      />

      <Button className="w-full" disabled={isPending} type="submit">
        {isPending ? <Spinner /> : "Submit Request"}
      </Button>
    </form>
  );
}
