"use client";

import Color from "color";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FormColorInputProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  formId?: string;
  onValueChange?: (value: string) => void;
}

export function FormColorInput<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  disabled = false,
  className,
  formId,
  onValueChange,
}: FormColorInputProps<TFieldValues>) {
  const inputId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const handleColorChange = (newColor: string) => {
          if (newColor !== "transparent") {
            try {
              const hex = Color(newColor).hex();
              field.onChange(hex);
              onValueChange?.(hex);
            } catch {
              // ignore invalid color input
            }
            return;
          }
          field.onChange(newColor);
          onValueChange?.(newColor);
        };

        return (
          <Field className={cn(className)} data-invalid={fieldState.invalid}>
            {label && (
              <FieldLabel className="text-sm" htmlFor={inputId}>
                {label}{" "}
                {required && <span className="text-destructive">*</span>}
              </FieldLabel>
            )}
            <Input
              className="w-10 h-10 p-0.5 rounded-md cursor-pointer"
              disabled={disabled}
              id={inputId}
              onChange={(e) => handleColorChange(e.target.value)}
              type="color"
              value={(field.value as string) || "#000000"}
            />
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
