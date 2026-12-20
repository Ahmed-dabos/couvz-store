"use client";

import { Refresh01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type {
  FieldPath,
  FieldValues,
  PathValue,
  UseFormReturn,
} from "react-hook-form";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface FormSlugInputProps<TFieldValues extends FieldValues> {
  className?: string;
  description?: string;
  disabled?: boolean;
  form: UseFormReturn<TFieldValues>;
  label?: string;
  name: FieldPath<TFieldValues>;
  placeholder?: string;
  /** Tooltip for the regenerate button */
  regenerateTitle?: string;
  required?: boolean;
  titleFieldName?: FieldPath<TFieldValues>;
}

function fieldNameToId(name: FieldPath<FieldValues>): string {
  return String(name).replace(/\./g, "-");
}

/** URL-friendly slug from plain text (Latin + Arabic letters, numbers, hyphens). */
export function generateSlug(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase()
    .trim();
}

export function FormSlugInput<TFieldValues extends FieldValues>({
  form,
  name,
  titleFieldName = "title" as FieldPath<TFieldValues>,
  label = "URL slug",
  required = true,
  placeholder = "my-blog-post",
  description,
  disabled = false,
  className,
  regenerateTitle = "Regenerate from title",
}: FormSlugInputProps<TFieldValues>) {
  if (!form?.control) {
    throw new Error("FormSlugInput requires a valid useForm() return value.");
  }

  const inputId = fieldNameToId(name);

  const formatSlug = (value: string) => generateSlug(value);

  const regenerateSlug = () => {
    const title = form.getValues(titleFieldName);
    if (title == null || String(title).trim() === "") {
      void form.trigger(titleFieldName);
      return;
    }
    form.setValue(
      name,
      generateSlug(String(title)) as PathValue<
        TFieldValues,
        FieldPath<TFieldValues>
      >,
      {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      }
    );
  };

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field className={cn(className)} data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel htmlFor={inputId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <div className="relative flex items-center gap-2">
            <Input
              {...field}
              aria-invalid={fieldState.invalid}
              className="h-10 pe-11"
              disabled={disabled}
              id={inputId}
              onChange={(e) =>
                field.onChange(
                  formatSlug(e.target.value) as PathValue<
                    TFieldValues,
                    FieldPath<TFieldValues>
                  >
                )
              }
              placeholder={placeholder}
              value={(field.value as string) ?? ""}
            />
            <Button
              className="absolute inset-e-1 top-1/2 size-8 -translate-y-1/2 shrink-0"
              disabled={disabled}
              onClick={regenerateSlug}
              size="icon"
              title={regenerateTitle}
              type="button"
              variant="ghost"
            >
              <HugeiconsIcon
                className="size-4"
                icon={Refresh01Icon}
                strokeWidth={2}
              />
            </Button>
          </div>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
