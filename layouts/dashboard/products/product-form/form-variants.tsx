"use client";

import {
  Add01Icon,
  Delete02Icon,
  ImageAdd01Icon,
  InformationCircleIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import React, { useState } from "react";
import { type UseFormReturn, useFieldArray, useWatch } from "react-hook-form";
import { useAssetDialogStore } from "@/components/asset-dialog/asset-dialog.store";
import type { MediaAsset } from "@/components/asset-dialog/assets-dialog.types";
import { FormInput } from "@/components/inputs/form-input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  ProductFormInput,
  ProductFormValues,
  VariantCombination,
} from "./product-form.dto";

type ProductForm = UseFormReturn<ProductFormInput, unknown, ProductFormValues>;

import { generateAllCombinations } from "./product-form.utils";

export function FormVariants({ form }: { form: ProductForm }) {
  const { openDialog } = useAssetDialogStore();

  const isSubmitting = form.formState.isSubmitting;

  // Use field array for variants
  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control: form.control,
    name: "variants.options",
  });

  const currentVariants =
    useWatch({
      control: form.control,
      name: "variants.variants",
    }) ?? [];

  // Watch all variant options and values directly
  const watchedOptions = useWatch({
    control: form.control,
    name: "variants.options",
  });

  const updateVariants = React.useCallback(() => {
    if (!watchedOptions || watchedOptions.length === 0) {
      form.setValue("variants.variants", undefined);
      return;
    }

    const validOptions = watchedOptions
      .map((option: any) => {
        if (!(option?.type && option?.values)) return null;
        const filteredValues = option.values.filter((v: any) => v?.trim());
        return { type: option.type, values: filteredValues };
      })
      .filter(
        (option: any): option is { type: string; values: string[] } =>
          option !== null && option.type?.trim() && option.values?.length > 0
      );

    if (validOptions.length === 0) {
      form.setValue("variants.variants", undefined);
      return;
    }

    const existingVariants = (form.getValues("variants.variants") ||
      []) as VariantCombination[];
    const allCombinations = generateAllCombinations(validOptions);

    const newVariants: VariantCombination[] = allCombinations.map(
      (combination: Record<string, string>) => {
        const title = Object.values(combination).join(" / ");

        const existingVariant = existingVariants.find((v: any) => {
          if (!v.combination) return false;
          return Object.keys(combination).every(
            (key) => v.combination[key] === combination[key]
          );
        });

        return {
          id: existingVariant?.id,
          combination,
          title,
          price: existingVariant?.price ?? 0,
          stock: existingVariant?.stock ?? 0,
          image: existingVariant?.image ?? null,
          discountPrice: existingVariant?.discountPrice ?? null,
          sku: existingVariant?.sku ?? undefined,
          barcode: existingVariant?.barcode ?? undefined,
          lowStockThreshold: existingVariant?.lowStockThreshold ?? undefined,
          isActive: existingVariant?.isActive ?? true,
        };
      }
    );

    form.setValue("variants.variants", newVariants);
  }, [watchedOptions, form]);

  // Update variants whenever watchedOptions change
  React.useEffect(() => {
    updateVariants();
  }, [watchedOptions]);

  const handleAddVariant = () => {
    if (variantFields.length >= 3) return;

    appendVariant({
      type: "",
      values: [""],
    });
  };

  const handleImageSelect = (fieldName: string) => {
    openDialog({
      onSelect: (assets: MediaAsset[]) => {
        const imageUrl = assets[0]?.fileUrl || "";
        form.setValue(fieldName as any, imageUrl);
      },
      multiple: false,
      acceptedTypes: ["image"],
    });
  };

  const handleImageRemove = (fieldName: string) => {
    form.setValue(fieldName as any, null);
  };

  const handleDeleteVariant = (index: number) => {
    removeVariant(index);
    // Don't manually set variants to undefined here - let the useEffect handle it
  };

  const handleAddValue = (variantIndex: number) => {
    const currentValues =
      form.getValues(`variants.options.${variantIndex}.values`) || [];
    form.setValue(`variants.options.${variantIndex}.values`, [
      ...currentValues,
      "",
    ]);
  };

  const handleDeleteValue = (variantIndex: number, valueIndex: number) => {
    const currentValues =
      form.getValues(`variants.options.${variantIndex}.values`) || [];
    if (currentValues.length > 1) {
      const newValues = currentValues.filter(
        (_, index) => index !== valueIndex
      );
      form.setValue(`variants.options.${variantIndex}.values`, newValues);
    }
  };

  return (
    <div className="h-full bg-white rounded-lg space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <h4 className="text-foreground font-medium">
            Variant Types and Options
          </h4>
          <p className="text-xs text-muted-foreground">Variant description</p>
        </div>

        <Button
          className="flex items-center h-10.5 px-9 gap-2 hover:bg-primary bg-primary/15 text-primary hover:text-white transition-colors rounded-xl"
          disabled={isSubmitting || variantFields.length >= 3}
          onClick={handleAddVariant}
          type="button"
        >
          Add Variant Type
          <HugeiconsIcon className="h-4 w-4" icon={Add01Icon} />
        </Button>
      </div>

      {/* Variants Accordion */}
      {variantFields.length > 0 && (
        <Accordion className="w-full space-y-1">
          {variantFields.map((field, variantIndex) => (
            <AccordionItem
              className="border border-border! rounded-lg"
              key={field.id}
              value={`variant-${variantIndex}`}
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline border-b border-border">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3 ">
                    {/* <GripHorizontal className="h-4 w-4 text-gray-400" /> */}
                    <span className="font-medium text-base">
                      {watchedOptions?.[variantIndex]?.type?.trim() ||
                        "New Type"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      className="size-9 text-foreground"
                      disabled={isSubmitting}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteVariant(variantIndex);
                      }}
                      size="icon"
                      type="button"
                      variant="link"
                    >
                      <HugeiconsIcon className="h-4 w-4" icon={Delete02Icon} />
                    </Button>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 py-4">
                <div className="space-y-6">
                  {/* Variant Type */}
                  <div className="space-y-2">
                    <FormInput
                      className="bg-white"
                      control={form.control}
                      disabled={isSubmitting}
                      label="Option Type"
                      name={`variants.options.${variantIndex}.type`}
                      placeholder="Option Type"
                    />
                  </div>

                  {/* Variant Values */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">
                        Value or Property
                      </Label>
                    </div>

                    {(watchedOptions?.[variantIndex]?.values ?? []).map(
                      (value: string, valueIndex: number) => (
                        <div
                          className="flex items-center gap-2"
                          key={valueIndex}
                        >
                          {/* <GripHorizontal className="h-4 w-4 text-gray-400" /> */}
                          <div className="flex-1">
                            <FormInput
                              className="w-full bg-white"
                              control={form.control}
                              disabled={isSubmitting}
                              name={`variants.options.${variantIndex}.values.${valueIndex}`}
                              placeholder="Value"
                            />
                          </div>
                          <Button
                            className="size-10 bg-white cursor-pointer hover:bg-transparent text-red-600 hover:text-red-700"
                            onClick={() =>
                              handleDeleteValue(variantIndex, valueIndex)
                            }
                            size="icon"
                            type="button"
                            variant="outline"
                          >
                            <HugeiconsIcon
                              className="h-4 w-4"
                              icon={Delete02Icon}
                            />
                          </Button>
                        </div>
                      )
                    )}
                    <Button
                      className="h-10 w-full"
                      disabled={isSubmitting}
                      onClick={() => handleAddValue(variantIndex)}
                      type="button"
                    >
                      Add another value
                      <HugeiconsIcon className="h-4 w-4" icon={Add01Icon} />
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {/* Combinations Table */}
      {currentVariants.length > 0 && (
        <div className="space-y-4 mt-8">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="text-base font-medium text-foreground">
                Product Combinations
              </h5>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 grid grid-cols-12 gap-4 p-4">
              <div className="col-span-6">Combination</div>
              <div className="col-span-2 text-center flex items-center justify-center gap-2">
                Price
                <Tooltip>
                  <TooltipTrigger className="cursor-pointer">
                    <HugeiconsIcon
                      className="size-4"
                      icon={InformationCircleIcon}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add additional price</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="col-span-2">Stock</div>
              <div className="col-span-2 text-end">Additional Info</div>
            </div>

            {currentVariants.map((variant, variantIndex) => (
              <VariantRow
                fieldPath={`variants.variants.${variantIndex}`}
                form={form}
                isSubmitting={isSubmitting}
                key={variantIndex}
                onImageRemove={handleImageRemove}
                onImageSelect={handleImageSelect}
                variantCombination={variant.combination}
                variantTitle={variant.title}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface VariantRowProps {
  form: ProductForm;
  fieldPath: string;
  onImageSelect: (fieldName: string) => void;
  onImageRemove: (fieldName: string) => void;
  isSubmitting?: boolean;
  variantTitle?: string;
  variantCombination?: Record<string, string>;
}

function VariantRow({
  form,
  fieldPath,
  onImageSelect,
  onImageRemove,
  isSubmitting = false,
  variantTitle,
  variantCombination,
}: VariantRowProps) {
  const imageField = `${fieldPath}.image`;
  const priceField = `${fieldPath}.price`;
  const stockField = `${fieldPath}.stock`;

  const image = useWatch({
    control: form.control,
    name: imageField as any,
  });

  return (
    <div className="grid grid-cols-12 gap-4 py-4 px-4 border-b hover:bg-gray-50/50">
      {/* Combination Column */}
      <div className="col-span-6 flex items-center gap-3">
        <div className="relative">
          {image ? (
            <div className="relative size-12">
              <img
                alt="Variant image"
                aria-hidden
                className="size-12 object-cover rounded border"
                height={12}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                src={image}
                width={12}
              />
              <button
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors size-4 flex items-center justify-center"
                onClick={() => onImageRemove(imageField)}
                type="button"
              >
                <span className="text-xs">×</span>
              </button>
            </div>
          ) : (
            <Button
              className="size-12 border-dashed border-primary text-primary hover:border-gray-400 !p-0"
              onClick={() => onImageSelect(imageField)}
              size="sm"
              type="button"
              variant="outline"
            >
              <HugeiconsIcon className="size-5!" icon={ImageAdd01Icon} />
            </Button>
          )}
        </div>
        <div className="flex-1">
          <div className="font-medium text-sm">{variantTitle}</div>
          {variantCombination && (
            <div className="text-xs text-muted-foreground mt-1">
              {Object.entries(variantCombination).map(([key, value], index) => (
                <span key={key}>
                  {key}: {value}
                  {index < Object.entries(variantCombination).length - 1 &&
                    " • "}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Price Column */}
      <div className="col-span-2 flex items-center">
        <FormInput
          className="w-full"
          control={form.control}
          disabled={isSubmitting}
          name={priceField as any}
          placeholder="Price"
          type="number"
        />
      </div>

      {/* Stock Column */}
      <div className="col-span-2 flex items-center">
        <FormInput
          className="w-full"
          control={form.control}
          disabled={isSubmitting}
          name={stockField as any}
          placeholder="Quantity"
          type="number"
        />
      </div>
      <div className="col-span-2 flex items-center justify-end">
        <VariantDetailsDialog
          fieldPath={fieldPath}
          form={form}
          isSubmitting={isSubmitting}
          onImageRemove={onImageRemove}
          onImageSelect={onImageSelect}
          variantTitle={variantTitle}
        />
      </div>
    </div>
  );
}

interface VariantDetailsDialogProps {
  form: ProductForm;
  variantTitle?: string;
  fieldPath: string;
  isSubmitting?: boolean;
  onImageSelect: (fieldName: string) => void;
  onImageRemove: (fieldName: string) => void;
}

function VariantDetailsDialog({
  form,
  variantTitle,
  fieldPath,
  isSubmitting = false,
  onImageSelect,
  onImageRemove,
}: VariantDetailsDialogProps) {
  const [open, setOpen] = useState(false);

  const imageField = `${fieldPath}.image`;
  const skuField = `${fieldPath}.sku`;
  const barcodeField = `${fieldPath}.barcode`;
  const lowStockThresholdField = `${fieldPath}.lowStockThreshold`;
  const discountPriceField = `${fieldPath}.discountPrice`;

  const image = useWatch({
    control: form.control,
    name: imageField as any,
  });

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger>
        <Button
          className="text-left hover:underline cursor-pointer"
          size="icon"
          variant="outline"
        >
          <HugeiconsIcon className="h-4 w-4" icon={Settings01Icon} />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">Combination Details</DialogTitle>
          <DialogDescription>
            {variantTitle} - Combination Settings
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Combination Image</Label>
            <div className="flex items-center gap-4">
              <div className="relative">
                {image ? (
                  <div className="relative size-20">
                    <img
                      alt="Variant image"
                      aria-hidden
                      className="size-20 object-cover rounded border"
                      height={20}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      src={image}
                      width={20}
                    />
                    <button
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors size-5 flex items-center justify-center"
                      onClick={() => onImageRemove(imageField)}
                      type="button"
                    >
                      <span className="text-xs">×</span>
                    </button>
                  </div>
                ) : (
                  <Button
                    className="size-20 border-dashed border-primary text-primary hover:border-gray-400 !p-0"
                    onClick={() => onImageSelect(imageField)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <HugeiconsIcon className="size-8!" icon={ImageAdd01Icon} />
                  </Button>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                Click to add or change
              </div>
            </div>
          </div>

          {/* Basic Info Section */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">SKU Label</Label>
              <FormInput
                control={form.control}
                disabled={isSubmitting}
                name={skuField as any}
                placeholder="SKU-001"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Barcode</Label>
              <FormInput
                control={form.control}
                disabled={isSubmitting}
                name={barcodeField as any}
                placeholder="123456789"
              />
            </div>
          </div>

          {/* Pricing Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Discount Price</Label>
            <FormInput
              control={form.control}
              disabled={isSubmitting}
              name={discountPriceField as any}
              placeholder="Discount Price"
              type="number"
            />
          </div>

          {/* Stock Management Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              <div className="flex items-center gap-3">Low Stock Alert</div>
            </Label>
            <FormInput
              control={form.control}
              disabled={isSubmitting}
              name={lowStockThresholdField as any}
              placeholder="Low Stock Alert"
              type="number"
            />
          </div>

          <Button className="w-full" onClick={() => setOpen(false)}>
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
