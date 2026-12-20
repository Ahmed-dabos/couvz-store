"use client";

import type React from "react";
import type {
  Control,
  FieldPath,
  FieldValues,
  PathValue,
  UseFormSetValue,
} from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import { MultiFileUpload } from "@/components/inputs/multi-file-upload";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";

type MultiFileUploadOwnProps = Omit<
  React.ComponentProps<typeof MultiFileUpload>,
  "onChange" | "value"
>;

export interface FormMultiFileUploadProps<TFieldValues extends FieldValues>
  extends MultiFileUploadOwnProps {
  control: Control<TFieldValues>;
  description?: string;
  /** Optional field path for cover / primary image path (single string, e.g. `cover`). */
  featuredFieldName?: FieldPath<TFieldValues>;
  label?: string;
  name: FieldPath<TFieldValues>;
  required?: boolean;
  /** Required when `featuredFieldName` is set — pass `setValue` from `useForm()`. */
  setValue?: UseFormSetValue<TFieldValues>;
}

function fieldNameToId(name: FieldPath<FieldValues>): string {
  return String(name).replace(/\./g, "-");
}

function FeaturedPathWatch<TFieldValues extends FieldValues>({
  control,
  name,
  children,
}: {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  children: (featuredPath: string | null) => React.ReactNode;
}) {
  const raw = useWatch({ control, name });
  const featuredPath = typeof raw === "string" ? raw : null;
  return <>{children(featuredPath)}</>;
}

export function FormMultiFileUpload<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  className,
  featuredFieldName,
  setValue,
  ...multiFileProps
}: FormMultiFileUploadProps<TFieldValues>) {
  const inputId = fieldNameToId(name);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const value = Array.isArray(field.value) ? field.value : [];

        const upload = (
          featuredPath: string | null,
          onFeaturedPathChange?: (path: string) => void
        ) => (
          <MultiFileUpload
            {...multiFileProps}
            featuredPath={featuredPath}
            onChange={(paths) =>
              field.onChange(
                paths as PathValue<TFieldValues, FieldPath<TFieldValues>>
              )
            }
            onFeaturedPathChange={onFeaturedPathChange}
            value={value}
          />
        );

        return (
          <Field className={cn(className)} data-invalid={fieldState.invalid}>
            {label ? (
              <FieldLabel className="text-sm" htmlFor={inputId}>
                {label}{" "}
                {required ? <span className="text-destructive">*</span> : null}
              </FieldLabel>
            ) : null}
            {featuredFieldName && setValue ? (
              <FeaturedPathWatch control={control} name={featuredFieldName}>
                {(featuredPath) =>
                  upload(featuredPath, (path) =>
                    setValue(
                      featuredFieldName,
                      path as PathValue<TFieldValues, typeof featuredFieldName>,
                      { shouldDirty: true, shouldValidate: true }
                    )
                  )
                }
              </FeaturedPathWatch>
            ) : (
              upload(null, undefined)
            )}
            {description ? (
              <FieldDescription>{description}</FieldDescription>
            ) : null}
            {fieldState.invalid ? (
              <FieldError errors={[fieldState.error]} />
            ) : null}
          </Field>
        );
      }}
    />
  );
}
