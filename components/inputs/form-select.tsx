"use client";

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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface FormSelectOption<T = string> {
  label: string;
  value: T;
}

export interface FormSelectProps<TFieldValues extends FieldValues> {
  /** Custom content instead of options - use when you need SelectGroup, SelectLabel, etc. */
  children?: React.ReactNode;
  className?: string;
  control: Control<TFieldValues>;
  description?: string;
  disabled?: boolean;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  options?: FormSelectOption<
    PathValue<TFieldValues, FieldPath<TFieldValues>>
  >[];
  placeholder?: string;
  required?: boolean;
}

export function FormSelect<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder = "Select...",
  required = false,
  disabled = false,
  formId,
  options,
  className,
  children,
}: FormSelectProps<TFieldValues>) {
  const triggerId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel htmlFor={triggerId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <Select
            disabled={disabled}
            onValueChange={(value) => {
              field.onChange(
                value as PathValue<TFieldValues, FieldPath<TFieldValues>>
              );
            }}
            value={
              field.value
                ? options?.find((o) => o.value === field.value)?.label
                : ""
            }
          >
            <SelectTrigger
              aria-invalid={fieldState.invalid}
              className={cn("w-full min-h-10", className)}
              id={triggerId}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {children ?? (
                <SelectGroup>
                  {(options ?? []).map((opt) => (
                    <SelectItem
                      key={String(opt.value)}
                      value={String(opt.value)}
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
            </SelectContent>
          </Select>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
