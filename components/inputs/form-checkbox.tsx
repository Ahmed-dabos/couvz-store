"use client";

import type {
  Control,
  FieldPath,
  FieldValues,
  PathValue,
} from "react-hook-form";
import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";

export interface FormCheckboxProps<TFieldValues extends FieldValues> {
  className?: string;
  control: Control<TFieldValues>;
  description?: string;
  disabled?: boolean;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  /** Use horizontal layout (checkbox beside label) - default for checkbox */
  orientation?: "vertical" | "horizontal";
  required?: boolean;
}

export function FormCheckbox<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  disabled = false,
  formId,
  orientation = "horizontal",
  className,
}: FormCheckboxProps<TFieldValues>) {
  const inputId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          className={cn(className)}
          data-invalid={fieldState.invalid}
          orientation={orientation}
        >
          <Checkbox
            aria-invalid={fieldState.invalid}
            checked={!!field.value}
            disabled={disabled}
            id={inputId}
            onCheckedChange={(checked) =>
              field.onChange(
                !!checked as PathValue<TFieldValues, FieldPath<TFieldValues>>
              )
            }
          />
          {label && (
            <FieldLabel className="font-normal" htmlFor={inputId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
