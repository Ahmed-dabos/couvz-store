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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

type AddonAlign = "block-start" | "block-end";

export interface FormTextareaGroupProps<TFieldValues extends FieldValues>
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    "name" | "value" | "onChange"
  > {
  /** Addon content - use block-start or block-end for textarea (per shadcn Input Group docs) */
  addon?: React.ReactNode;
  addonAlign?: AddonAlign;
  control: Control<TFieldValues>;
  description?: string;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  required?: boolean;
}

export function FormTextareaGroup<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  className,
  required = false,
  disabled = false,
  formId,
  addon,
  addonAlign = "block-end",
  ...props
}: FormTextareaGroupProps<TFieldValues>) {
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
          <InputGroup>
            <InputGroupTextarea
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
            {addon && (
              <InputGroupAddon align={addonAlign}>{addon}</InputGroupAddon>
            )}
          </InputGroup>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
