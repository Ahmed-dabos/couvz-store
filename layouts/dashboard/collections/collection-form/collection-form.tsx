"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Cancel01Icon, CloudUploadIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormFileUpload } from "@/components/inputs/form-file-upload";
import { FormInput } from "@/components/inputs/form-input";
import { FormSectionCard } from "@/components/inputs/form-section-card";
import { FormSlugInput } from "@/components/inputs/form-slug-input";
import { FormTextarea } from "@/components/inputs/form-textarea";
import { ProductSelector } from "@/components/inputs/products-selector";
import { SeoInputs } from "@/components/inputs/seo-inputs";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { getPublicUrl } from "@/lib/utils";
import { COLLECTION_DEFAULTS } from "./collection-form.constants";
import {
  type CollectionFormValues,
  collectionFormSchema,
} from "./collection-form.dto";
import { submitCollectionForm } from "./collection-form.server";

export function CollectionForm({
  initialData,
}: {
  initialData?: CollectionFormValues & { id: string };
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);

  const form = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionFormSchema),
    defaultValues: initialData ?? COLLECTION_DEFAULTS,
  });

  const onSubmit = (values: CollectionFormValues) => {
    startTransition(async () => {
      try {
        const result = await submitCollectionForm(values, initialData?.id);
        if (result?.success) {
          toast.success(
            isEdit
              ? "Collection updated successfully"
              : "Collection created successfully"
          );
          router.push("/dashboard/collections");
        } else {
          toast.error(result?.error ?? "Failed to save collection");
        }
      } catch (error) {
        console.error(error);
        toast.error(
          isEdit ? "Failed to update collection" : "Failed to create collection"
        );
      }
    });
  };

  return (
    <form
      className="mt-6 flex flex-col gap-6"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FormSectionCard title="Basic information">
          <FormInput
            control={form.control}
            label="Collection name"
            name="name"
            placeholder="Collection name"
            required
          />
          <FormSlugInput
            form={form}
            label="URL slug"
            name="slug"
            placeholder="my-collection"
            required
            titleFieldName="name"
          />
          <FormTextarea
            control={form.control}
            label="Description"
            name="description"
            placeholder="Describe this collection"
            rows={4}
          />
        </FormSectionCard>

        <FormSectionCard title="Collection image">
          <FormFileUpload
            allowedTypes={["image/*"]}
            bucket="studio"
            className="w-full rounded-xl"
            control={form.control}
            label="Cover image"
            maxSize={2 * 1024 * 1024}
            name="image"
            placeholderImage="/favicon-placeholder.jpg"
            previewSize={200}
            required
          >
            <div className="relative items-center justify-center py-4 text-center">
              <div className="mb-4 flex w-full items-center justify-center rounded-lg border-2 border-dashed border-primary bg-primary-100 p-4 py-8 dark:border-gray-600 dark:bg-gray-700">
                <div className="w-full">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <HugeiconsIcon
                      className="size-10 text-primary"
                      icon={CloudUploadIcon}
                      strokeWidth={2}
                    />

                    <p className="text-base font-semibold text-primary dark:text-gray-400">
                      Drag and drop cover image here or click to upload
                    </p>
                    <p className="text-xs text-foreground dark:text-gray-400">
                      We support JPG, PNG, GIF, WEBP and SVG
                    </p>
                  </div>
                </div>
              </div>
              {form.watch("image") ? (
                <>
                  <div className="absolute inset-0 w-full rounded-lg">
                    <Image
                      alt="Cover preview"
                      className="h-full w-full rounded-lg object-cover"
                      fill
                      src={getPublicUrl(form.watch("image") ?? "", "studio")}
                    />
                  </div>
                  <Button
                    aria-label="Remove cover image"
                    className="absolute inset-e-2 top-2 z-10 size-9 rounded-full shadow-md"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      form.setValue("image", "", {
                        shouldDirty: true,
                        shouldValidate: true,
                        shouldTouch: true,
                      });
                    }}
                    size="icon"
                    type="button"
                    variant="secondary"
                  >
                    <HugeiconsIcon
                      className="size-4"
                      icon={Cancel01Icon}
                      strokeWidth={2}
                    />
                  </Button>
                </>
              ) : null}
            </div>
          </FormFileUpload>
        </FormSectionCard>
      </div>
      <SeoInputs form={form} isPending={isPending} />

      <FormSectionCard title="Products">
        <Controller
          control={form.control}
          name="products"
          render={({ field }) => (
            <ProductSelector
              initialProduct={field.value ?? []}
              onChange={field.onChange}
              options={{ showProductsList: true }}
            />
          )}
        />
      </FormSectionCard>

      <div className="flex flex-wrap gap-2">
        <Button disabled={isPending} type="submit">
          {isEdit ? "Update collection" : "Create collection"}
          {isPending ? <Spinner /> : null}
        </Button>
      </div>
    </form>
  );
}
