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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface FormInputProps<TFieldValues extends FieldValues>
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "name" | "value" | "onChange"
  > {
  control: Control<TFieldValues>;
  description?: string;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  required?: boolean;
}

export function FormInput<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  className,
  type = "text",
  required = false,
  disabled = false,
  formId,
  ...props
}: FormInputProps<TFieldValues>) {
  const inputId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel className="text-sm" htmlFor={inputId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <Input
            {...field}
            {...props}
            aria-invalid={fieldState.invalid}
            className={cn("h-10 ", className)}
            disabled={disabled}
            id={inputId}
            onChange={(e) => {
              if (type === "number") {
                field.onChange(
                  e.target.value === "" ? null : e.target.valueAsNumber
                );
              } else {
                field.onChange(
                  e.target.value as PathValue<
                    TFieldValues,
                    FieldPath<TFieldValues>
                  >
                );
              }
            }}
            onWheel={
              type === "number" ? (e) => e.currentTarget.blur() : undefined
            }
            placeholder={placeholder}
            type={type}
            value={
              type === "number"
                ? ((field.value as number | null) ?? "")
                : ((field.value as string) ?? "")
            }
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
