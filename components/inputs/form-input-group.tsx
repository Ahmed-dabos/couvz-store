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
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

type AddonAlign = "inline-start" | "inline-end" | "block-start" | "block-end";

export interface FormInputGroupProps<TFieldValues extends FieldValues>
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "name" | "value" | "onChange"
  > {
  /** Addon content (icon, text, button, etc.) - placed after input in DOM, positioned via addonAlign */
  addon?: React.ReactNode;
  addonAlign?: AddonAlign;
  control: Control<TFieldValues>;
  description?: string;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  required?: boolean;
}

export function FormInputGroup<TFieldValues extends FieldValues>({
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
  addon,
  addonAlign = "inline-start",
  ...props
}: FormInputGroupProps<TFieldValues>) {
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
          <InputGroup className={cn("h-10", className)}>
            <InputGroupInput
              {...field}
              {...props}
              aria-invalid={fieldState.invalid}
              className={cn(className)}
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
