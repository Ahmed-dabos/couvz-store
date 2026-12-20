"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormCheckbox } from "@/components/inputs/form-checkbox";
import { FormColorInput } from "@/components/inputs/form-color-input";
import { FormDatePicker } from "@/components/inputs/form-datepicker";
import { FormInput } from "@/components/inputs/form-input";
import { FormSelect } from "@/components/inputs/form-select";
import { FormTextarea } from "@/components/inputs/form-textarea";
import {
  StudioUploader,
  UploadPreview,
} from "@/components/inputs/studio-upload";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  POPUP_DISPLAY_FREQUENCY_OPTIONS,
  POPUP_FORM_DESIGN_TYPES,
  type PopupFormValues,
} from "./popup.dto";
import { addPopupAction, editPopupAction } from "./popup.server";

const FORM_ID = "popup-form";

interface PopupFormProps {
  isEditing: boolean;
  popupId?: string;
  onCancel?: () => void;
  form: UseFormReturn<PopupFormValues>;
}

export function PopupForm({
  form,
  isEditing,
  popupId,
  onCancel,
}: PopupFormProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const limitDateRange = useWatch({
    control: form.control,
    name: "limitDateRange",
  });
  const designType = useWatch({ control: form.control, name: "designType" });

  function submitPopupForm(formData: PopupFormValues) {
    startTransition(async () => {
      const result =
        isEditing && popupId
          ? await editPopupAction({ popupId, formData })
          : await addPopupAction({ formData });

      if (result.success) {
        toast.success(
          isEditing
            ? "Popup updated successfully"
            : "Popup created successfully"
        );
        router.push("/dashboard/popups");
      } else {
        toast.error("Something went wrong while saving the popup.");
      }
    });
  }

  return (
    <div className="w-full h-full">
      <form className="space-y-7" onSubmit={form.handleSubmit(submitPopupForm)}>
        <div className="space-y-6 bg-white rounded-lg p-6 border">
          <FormSelect
            control={form.control}
            disabled={isPending}
            formId={FORM_ID}
            label="Design type"
            name="designType"
            options={POPUP_FORM_DESIGN_TYPES}
            placeholder="Select design type"
            required
          />

          <FormInput
            control={form.control}
            description="Give your popup a clear title."
            disabled={isPending}
            formId={FORM_ID}
            label="Title"
            name="title"
            placeholder="Enter popup title"
            required
          />

          <FormTextarea
            className="h-20 resize-none"
            control={form.control}
            description="Add the main content for this popup."
            disabled={isPending}
            formId={FORM_ID}
            label="Content"
            name="content"
            placeholder="Enter popup content"
            required
          />

          {designType !== "text_only" && (
            <Controller
              control={form.control}
              name="image"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm">Popup image</FieldLabel>
                  <div className="relative">
                    {field.value && (
                      <button
                        className="absolute z-10 -top-3 right-3 size-8 bg-destructive rounded-full flex items-center justify-center text-white"
                        onClick={() => field.onChange(null)}
                        type="button"
                      >
                        <HugeiconsIcon
                          icon={Cancel01Icon}
                          size={14}
                          strokeWidth={2}
                        />
                      </button>
                    )}
                    <StudioUploader onChange={(path) => field.onChange(path)}>
                      <UploadPreview
                        className="h-40"
                        previewUrl={field.value}
                      />
                    </StudioUploader>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}

          <div className="grid grid-cols-2 gap-6 w-full">
            <FormInput
              control={form.control}
              description="Optional button text to show on the popup."
              disabled={isPending}
              formId={FORM_ID}
              label="Button text"
              name="button.text"
              placeholder="Enter button text"
            />
            <FormInput
              control={form.control}
              description="Optional URL to open when the button is clicked."
              disabled={isPending}
              formId={FORM_ID}
              label="Button URL"
              name="button.url"
              placeholder="https://example.com"
            />
          </div>

          <div className="grid grid-cols-4 gap-6 w-full">
            <FormColorInput
              control={form.control}
              disabled={isPending}
              formId={FORM_ID}
              label="Popup background"
              name="popupColor"
            />
            <FormColorInput
              control={form.control}
              disabled={isPending}
              formId={FORM_ID}
              label="Text color"
              name="textColor"
            />
            <FormColorInput
              control={form.control}
              disabled={isPending}
              formId={FORM_ID}
              label="Button color"
              name="buttonColor"
            />
            <FormColorInput
              control={form.control}
              disabled={isPending}
              formId={FORM_ID}
              label="Button text color"
              name="buttonTextColor"
            />
          </div>

          <FormInput
            control={form.control}
            description="Delay before showing the popup after page load."
            disabled={isPending}
            formId={FORM_ID}
            label="Display delay"
            name="displayDelay"
            placeholder="Enter delay in seconds"
            required
            type="number"
          />

          <FormSelect
            control={form.control}
            disabled={isPending}
            formId={FORM_ID}
            label="Display frequency"
            name="displayFrequency"
            options={POPUP_DISPLAY_FREQUENCY_OPTIONS}
            placeholder="Select display frequency"
            required
          />

          <FormCheckbox
            control={form.control}
            formId={FORM_ID}
            label="Limit date range"
            name="limitDateRange"
          />

          {limitDateRange && (
            <div className="space-y-6">
              <FormDatePicker
                control={form.control}
                formId={FORM_ID}
                label="Start date"
                name="startDate"
                placeholder="Select start date"
              />
              <FormDatePicker
                control={form.control}
                formId={FORM_ID}
                label="End date"
                name="endDate"
                placeholder="Select end date"
              />
            </div>
          )}

          <FormCheckbox
            control={form.control}
            formId={FORM_ID}
            label="Show countdown"
            name="showCountdown"
          />
        </div>

        <div className="grid grid-cols-2 gap-6 w-full">
          <Button disabled={isPending} onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button disabled={isPending} type="submit">
            {isPending && <Spinner />}
            {isEditing ? "Save changes" : "Create popup"}
          </Button>
        </div>
      </form>
    </div>
  );
}
