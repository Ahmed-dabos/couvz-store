"use client";

import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format } from "date-fns";
import type { ComponentProps } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type CalendarProps = ComponentProps<typeof Calendar>;

interface FormDatePickerProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  description?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  formId?: string;
  dateFormat?: string;
  calendarProps?: Omit<CalendarProps, "selected" | "onSelect" | "mode">;
}

export function FormDatePicker<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder = "Pick a date",
  className,
  required = false,
  disabled = false,
  formId,
  dateFormat = "PPP",
  calendarProps,
}: FormDatePickerProps<TFieldValues>) {
  const inputId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          className={cn("flex flex-col", className)}
          data-invalid={fieldState.invalid}
        >
          {label && (
            <FieldLabel className="text-sm" htmlFor={inputId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <Popover>
            <PopoverTrigger>
              <Button
                className={cn(
                  "w-full pl-3 text-left font-normal h-10",
                  !field.value && "text-muted-foreground"
                )}
                disabled={disabled}
                id={inputId}
                variant="outline"
              >
                {field.value ? (
                  format(field.value as Date, dateFormat)
                ) : (
                  <span>{placeholder}</span>
                )}
                <HugeiconsIcon
                  className="ml-auto h-4 w-4 opacity-50"
                  icon={Calendar03Icon}
                  strokeWidth={2}
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                initialFocus
                mode="single"
                onSelect={field.onChange}
                selected={field.value as Date | undefined}
                {...calendarProps}
              />
            </PopoverContent>
          </Popover>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
