"use client";

import type React from "react";
import type {
  Control,
  FieldPath,
  FieldValues,
  PathValue,
} from "react-hook-form";
import { Controller } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface FormTextareaProps<TFieldValues extends FieldValues>
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    "name" | "value" | "onChange"
  > {
  control: Control<TFieldValues>;
  description?: string;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  required?: boolean;
}

export function FormTextarea<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  className,
  required = false,
  disabled = false,
  formId,
  ...props
}: FormTextareaProps<TFieldValues>) {
  const inputId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel htmlFor={inputId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <Textarea
            {...field}
            {...props}
            aria-invalid={fieldState.invalid}
            className={cn("min-h-24 resize-none", className)}
            disabled={disabled}
            id={inputId}
            onChange={(e) =>
              field.onChange(
                e.target.value as PathValue<
                  TFieldValues,
                  FieldPath<TFieldValues>
                >
              )
            }
            placeholder={placeholder}
            value={(field.value as string) ?? ""}
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
