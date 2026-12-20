"use client";

import type React from "react";
import type {
  Control,
  FieldPath,
  FieldValues,
  PathValue,
} from "react-hook-form";
import { Controller } from "react-hook-form";
import { FileUpload } from "@/components/inputs/file-upload";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";

type FileUploadOwnProps = Omit<
  React.ComponentProps<typeof FileUpload>,
  "onChange" | "defaultValue"
>;

export interface FormFileUploadProps<TFieldValues extends FieldValues>
  extends FileUploadOwnProps {
  control: Control<TFieldValues>;
  description?: string;
  label?: string;
  name: FieldPath<TFieldValues>;
  required?: boolean;
}

function fieldNameToId(name: FieldPath<FieldValues>): string {
  return String(name).replace(/\./g, "-");
}

export function FormFileUpload<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  className,
  children,
  ...fileUploadProps
}: FormFileUploadProps<TFieldValues>) {
  const inputId = fieldNameToId(name);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          className={cn("cursor-pointer", className)}
          data-invalid={fieldState.invalid}
        >
          {label && (
            <FieldLabel className="text-sm" htmlFor={inputId}>
              {label} {required && <span className="text-destructive">*</span>}
            </FieldLabel>
          )}
          <FileUpload
            {...fileUploadProps}
            defaultValue={field.value ?? null}
            inputId={inputId}
            onChange={(path) =>
              field.onChange(
                path as PathValue<TFieldValues, FieldPath<TFieldValues>>
              )
            }
          >
            {children}
          </FileUpload>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
