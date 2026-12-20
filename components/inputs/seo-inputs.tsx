import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { FormInput } from "./form-input";
import { FormSectionCard } from "./form-section-card";
import { StudioUploader, UploadPreview } from "./studio-upload";

interface SeoInputsProps {
  form: UseFormReturn<any>;
  isPending: boolean;
}

export function SeoInputs({ form, isPending }: SeoInputsProps) {
  return (
    <FormSectionCard title="SEO Settings">
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          control={form.control}
          disabled={isPending}
          label="Meta Title"
          name="seo.metaTitle"
          placeholder="Enter meta title"
        />
        <FormInput
          control={form.control}
          disabled={isPending}
          label="Meta Description"
          name="seo.metaDescription"
          placeholder="Enter meta description"
        />
      </div>

      <Controller
        control={form.control}
        name="seo.opengraph"
        render={({ field, fieldState }) => {
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel className="text-sm">OpenGraph</FieldLabel>

              <div className="relative">
                {field.value && (
                  <button
                    className="absolute z-10 -top-3 ltr:-right-3 rtl:-left-3 size-8 bg-destructive rounded-full flex-center text-white"
                    onClick={() => field.onChange(null)}
                    type="button"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
                  </button>
                )}
                <StudioUploader onChange={(path) => field.onChange(path)}>
                  <UploadPreview previewUrl={field.value} />
                </StudioUploader>
              </div>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />
    </FormSectionCard>
  );
}
