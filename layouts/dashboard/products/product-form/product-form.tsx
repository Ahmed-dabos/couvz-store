"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/inputs/form-input";
import { FormMultiFileUpload } from "@/components/inputs/form-multi-file-upload";
import { FormRichEditor } from "@/components/inputs/form-rich-editor";
import { FormSectionCard } from "@/components/inputs/form-section-card";
import { FormSlugInput } from "@/components/inputs/form-slug-input";
import { FormTextarea } from "@/components/inputs/form-textarea";
import { SeoInputs } from "@/components/inputs/seo-inputs";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { DiscountInput } from "./components/form-discount";
import { FormVariants } from "./form-variants";
import { PRODUCT_DEFAULTS } from "./product-form.constants";
import {
  type ProductFormInput,
  type ProductFormValues,
  productFormSchema,
} from "./product-form.dto";
import { submitProductForm } from "./product-form.server";

export function ProductForm({
  initialData,
}: {
  initialData?: ProductFormValues & { id: string };
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initialData ?? PRODUCT_DEFAULTS,
  });

  const onSubmit = (values: ProductFormValues) => {
    startTransition(async () => {
      try {
        const result = await submitProductForm(values, initialData?.id);
        if (result?.success) {
          toast.success(
            initialData?.id
              ? "Product updated successfully"
              : "Product created successfully"
          );

          if (!initialData) {
            router.push("/dashboard/products");
          }
        } else {
          toast.error(
            initialData?.id
              ? "Failed to update product"
              : "Failed to create product"
          );
        }
      } catch (error) {
        console.error(error);
        toast.error(
          initialData?.id
            ? "Failed to update product"
            : "Failed to create product"
        );
      }
    });
  };

  return (
    <FormProvider {...form}>
      <form
        className="mt-6 flex flex-col gap-6"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <FormSectionCard title="Basic information">
            <FormInput
              control={form.control}
              label="Product name"
              name="name"
              placeholder="Product name"
              required
            />
            <FormSlugInput
              form={form}
              label="URL slug"
              name="slug"
              placeholder="my-product"
              required
              titleFieldName="name"
            />
            <FormInput
              control={form.control}
              label="Price"
              name="price"
              placeholder="0.00"
              required
              type="text"
            />
            <DiscountInput form={form} />
            <FormTextarea
              control={form.control}
              label="Excerpt"
              name="excerpt"
              placeholder="Short summary for listings"
              rows={3}
            />
            <Controller
              control={form.control}
              name="isFeatured"
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={field.value}
                    id="isFeatured"
                    onCheckedChange={field.onChange}
                  />
                  <Label htmlFor="isFeatured">Featured product</Label>
                </div>
              )}
            />
          </FormSectionCard>

          <div className="lg:col-span-2">
            <FormSectionCard title="Product images">
              <FormMultiFileUpload
                acceptableFormats={{ "image/*": [] }}
                bucket="studio"
                control={form.control}
                description="Drag to reorder. First image is used as the main thumbnail."
                label="Gallery"
                maxFileSize={8 * 1024 * 1024}
                maxFiles={24}
                name="images"
                placeholders={{
                  condition: "JPG, PNG, WebP up to 8MB each.",
                  subtitle: "or click to browse",
                  title: "Drag and drop product images",
                }}
                previewOptions={{
                  label: "Images",
                  showConditionDescription: true,
                }}
                setValue={form.setValue}
              />
            </FormSectionCard>
          </div>
        </div>

        <FormSectionCard title="Content">
          <FormRichEditor
            control={form.control}
            label="Description"
            minHeight={320}
            name="description"
            placeholder="Product details…"
          />
        </FormSectionCard>
        <SeoInputs form={form} isPending={isPending} />

        <FormSectionCard title="Inventory">
          <div className="grid gap-4 md:grid-cols-2">
            <FormInput
              control={form.control}
              label="Stock"
              name="stock"
              placeholder="0"
              type="text"
            />
            <FormInput
              control={form.control}
              label="Low stock threshold"
              name="lowStockThreshold"
              placeholder="5"
              type="text"
            />
          </div>
        </FormSectionCard>
        <FormSectionCard title="Variants">
          <FormVariants form={form} />
        </FormSectionCard>

        <div className="flex flex-wrap gap-2">
          <Button disabled={isPending} type="submit">
            {initialData?.id ? "Update product" : "Create product"}
            {isPending ? <Spinner /> : null}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
