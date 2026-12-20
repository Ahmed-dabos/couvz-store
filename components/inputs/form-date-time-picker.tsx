"use client";

import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format } from "date-fns";
import { type ComponentProps, useState } from "react";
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
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type CalendarProps = ComponentProps<typeof Calendar>;

interface FormDateTimePickerProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  description?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  formId?: string;
  isModal?: boolean;
  calendarProps?: Omit<CalendarProps, "selected" | "onSelect" | "mode">;
}

export function FormDateTimePicker<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder = "Select date and time",
  className,
  required = false,
  disabled = false,
  formId,
  isModal = false,
  calendarProps,
}: FormDateTimePickerProps<TFieldValues>) {
  const [isOpen, setIsOpen] = useState(false);
  const inputId = formId ? `${formId}-${String(name)}` : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selectedDate = field.value
          ? new Date(field.value as Date)
          : undefined;

        const timeValue = selectedDate
          ? `${selectedDate.getHours().toString().padStart(2, "0")}:${selectedDate.getMinutes().toString().padStart(2, "0")}`
          : "00:00";

        const handleDateSelect = (date: Date | undefined) => {
          if (!date) {
            field.onChange(undefined);
            return;
          }
          const newDate = new Date(date);
          if (selectedDate) {
            newDate.setHours(selectedDate.getHours());
            newDate.setMinutes(selectedDate.getMinutes());
            newDate.setSeconds(0);
            newDate.setMilliseconds(0);
          }
          field.onChange(newDate);
        };

        const handleTimeChange = (timeString: string) => {
          const [hoursStr = "0", minutesStr = "0"] = timeString.split(":");
          const hours = Number.parseInt(hoursStr, 10);
          const minutes = Number.parseInt(minutesStr, 10);
          if (Number.isNaN(hours) || Number.isNaN(minutes)) return;
          const newDate = selectedDate ? new Date(selectedDate) : new Date();
          newDate.setHours(hours);
          newDate.setMinutes(minutes);
          newDate.setSeconds(0);
          newDate.setMilliseconds(0);
          field.onChange(newDate);
        };

        return (
          <Field
            className={cn("flex flex-col", className)}
            data-invalid={fieldState.invalid}
          >
            {label && (
              <FieldLabel className="text-sm" htmlFor={inputId}>
                {label}{" "}
                {required && <span className="text-destructive">*</span>}
              </FieldLabel>
            )}
            <Popover modal={isModal} onOpenChange={setIsOpen} open={isOpen}>
              <PopoverTrigger>
                <Button
                  className={cn(
                    "w-full justify-start text-left font-normal h-10",
                    !field.value && "text-muted-foreground"
                  )}
                  disabled={disabled}
                  id={inputId}
                  variant="outline"
                >
                  <HugeiconsIcon
                    className="mr-2 h-4 w-4 opacity-50"
                    icon={Calendar03Icon}
                    strokeWidth={2}
                  />
                  {selectedDate ? (
                    <span>
                      {format(selectedDate, "PPP")} at{" "}
                      {format(selectedDate, "HH:mm")}
                    </span>
                  ) : (
                    <span>{placeholder}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-0">
                <div className="flex flex-col">
                  <Calendar
                    initialFocus
                    mode="single"
                    onSelect={handleDateSelect}
                    selected={selectedDate}
                    {...calendarProps}
                  />
                  <div className="border-t p-3">
                    <Input
                      className="h-9"
                      onChange={(e) => handleTimeChange(e.target.value)}
                      type="time"
                      value={timeValue}
                    />
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
