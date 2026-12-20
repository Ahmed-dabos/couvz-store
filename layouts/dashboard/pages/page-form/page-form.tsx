"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/inputs/form-input";
import { FormRichEditor } from "@/components/inputs/form-rich-editor";
import { FormSectionCard } from "@/components/inputs/form-section-card";
import { FormSlugInput } from "@/components/inputs/form-slug-input";
import { SeoInputs } from "@/components/inputs/seo-inputs";
import {
  StudioUploader,
  UploadPreview,
} from "@/components/inputs/studio-upload";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import type { Page } from "@/db/types/models.types";
import { type PageFormValues, pageFormSchema } from "./page-form.dto";
import { createPageAction, updatePageAction } from "./page-form.server";

export function PageForm({ initData }: { initData?: Page }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const form = useForm<PageFormValues>({
    resolver: zodResolver(pageFormSchema),
    defaultValues: {
      name: initData?.name || "",
      slug: initData?.slug || "",
      body: initData?.body || "",
      image: initData?.image || undefined,
      status: (initData?.status as any) || "published",
      seo: {
        metaTitle: initData?.seo?.metaTitle || undefined,
        metaDescription: initData?.seo?.metaDescription || undefined,
        opengraph: initData?.seo?.opengraph || undefined,
      },
      parentId: initData?.parentId || undefined,
    },
  });

  function onSubmit(values: PageFormValues) {
    startTransition(async () => {
      const { success, error } = initData
        ? await updatePageAction(values, initData.id)
        : await createPageAction(values);
      if (success) {
        toast.success(
          initData ? "Page updated successfully" : "Page created successfully"
        );
        if (!initData) {
          router.push("/dashboard/pages");
        }
      } else {
        toast.error(error);
      }
    });
  }
  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <FormSectionCard title="Basic information">
        <div className="grid grid-cols-2 gap-4">
          <FormInput
            control={form.control}
            disabled={isPending}
            label="Name"
            name="name"
            placeholder="Enter title"
          />

          <FormSlugInput
            disabled={isPending}
            form={form}
            label="Slug"
            name="slug"
            placeholder="Enter slug"
            titleFieldName="name"
          />
        </div>

        <div className="col-span-2">
          <FormRichEditor
            control={form.control}
            label="Body"
            name="body"
            placeholder="Enter body"
          />
        </div>

        <div className="col-span-2">
          <Controller
            control={form.control}
            name="image"
            render={({ field, fieldState }) => {
              return (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm">Image</FieldLabel>

                  <div className="relative">
                    {field.value && (
                      <button
                        className="absolute z-10 -top-3 ltr:-right-3 rtl:-left-3 size-8 bg-destructive rounded-full flex-center text-white"
                        onClick={() => field.onChange(null)}
                        type="button"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
                      </button>
                    )}
                    <StudioUploader onChange={(path) => field.onChange(path)}>
                      <UploadPreview previewUrl={field.value} />
                    </StudioUploader>
                  </div>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              );
            }}
          />
        </div>
      </FormSectionCard>
      <SeoInputs form={form} isPending={isPending} />
      <div className="flex items-center gap-4">
        <Button
          className="flex items-center gap-2"
          disabled={isPending}
          type="submit"
          variant="default"
        >
          {isPending && <Spinner className="w-4 h-4 animate-spin mr-2" />}

          {initData ? "Update" : "Create"}
        </Button>
        <Button disabled={isPending} type="button" variant="outline">
          Cancel
        </Button>
      </div>
    </form>
  );
}
