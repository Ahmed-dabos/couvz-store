"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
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

const JoditEditor = dynamic(() => import("jodit-react"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden
      className="min-h-[320px] rounded-md border border-input bg-muted/20"
    />
  ),
});

function fieldNameToId(name: FieldPath<FieldValues>): string {
  return String(name).replace(/\./g, "-");
}

export interface FormRichEditorProps<TFieldValues extends FieldValues> {
  className?: string;
  control: Control<TFieldValues>;
  description?: string;
  dir?: "ltr" | "rtl";
  label?: string;
  /** Editor min height in px */
  minHeight?: number;
  name: FieldPath<TFieldValues>;
  placeholder?: string;
  required?: boolean;
}

export function FormRichEditor<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  placeholder,
  className,
  minHeight = 360,
  dir = "ltr",
}: FormRichEditorProps<TFieldValues>) {
  const editorId = fieldNameToId(name);

  const config = useMemo(
    () => ({
      placeholder: placeholder ?? "",
      minHeight,
      height: "auto" as const,
      direction: dir,
      askBeforePasteFromWord: false,
      defaultActionOnPaste: "insert_clear_html" as const,
    }),
    [placeholder, minHeight, dir]
  );

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field className={cn(className)} data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel htmlFor={editorId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <div
            className={cn(
              "jodit-form-wrapper overflow-hidden rounded-md border border-input bg-background [&_.jodit-container]:border-0!",
              fieldState.invalid && "border-destructive"
            )}
          >
            <JoditEditor
              config={config}
              id={editorId}
              onBlur={() => field.onBlur()}
              onChange={(value) =>
                field.onChange(
                  value as PathValue<TFieldValues, FieldPath<TFieldValues>>
                )
              }
              tabIndex={0}
              value={(field.value as string) ?? ""}
            />
          </div>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
