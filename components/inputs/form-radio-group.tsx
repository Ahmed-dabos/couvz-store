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
import { cn } from "@/lib/utils";

export interface FormRadioOption<T = string> {
  label: string;
  value: T;
}

export interface FormRadioGroupProps<TFieldValues extends FieldValues> {
  className?: string;
  control: Control<TFieldValues>;
  description?: string;
  disabled?: boolean;
  formId?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  options: FormRadioOption<PathValue<TFieldValues, FieldPath<TFieldValues>>>[];
  /** Layout: row (horizontal) or column (vertical) */
  orientation?: "horizontal" | "vertical";
  required?: boolean;
}

export function FormRadioGroup<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  disabled = false,
  formId,
  options,
  orientation = "vertical",
  className,
}: FormRadioGroupProps<TFieldValues>) {
  const baseId = formId ? `${formId}-${String(name)}` : String(name);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field className={cn(className)} data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <div
            aria-invalid={fieldState.invalid}
            aria-labelledby={label ? `${baseId}-label` : undefined}
            className={cn(
              "flex gap-4",
              orientation === "vertical" && "flex-col",
              orientation === "horizontal" && "flex-row flex-wrap"
            )}
            role="radiogroup"
          >
            {options.map((opt, index) => {
              const optId = `${baseId}-${index}`;
              const isChecked =
                field.value === opt.value ||
                String(field.value) === String(opt.value);

              return (
                <div
                  className="flex items-center gap-2"
                  key={String(opt.value)}
                >
                  <input
                    aria-invalid={fieldState.invalid}
                    checked={isChecked}
                    className="size-4 rounded-full border border-input bg-input/20 text-primary transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={disabled}
                    id={optId}
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={() =>
                      field.onChange(
                        opt.value as PathValue<
                          TFieldValues,
                          FieldPath<TFieldValues>
                        >
                      )
                    }
                    type="radio"
                    value={String(opt.value)}
                  />
                  <FieldLabel
                    className="cursor-pointer font-normal"
                    htmlFor={optId}
                  >
                    {opt.label}
                  </FieldLabel>
                </div>
              );
            })}
          </div>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
