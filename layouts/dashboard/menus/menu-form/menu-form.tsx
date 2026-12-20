"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormCheckbox } from "@/components/inputs/form-checkbox";
import { FormInput } from "@/components/inputs/form-input";
import { FormSelect } from "@/components/inputs/form-select";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { MenuType } from "../menus.types";
import { LinkSelector } from "./link-selector/link-selector";
import {
  type AddMenuLinkFormInput,
  type AddMenuLinkSchema,
  addMenuLinkSchema,
} from "./menu-form.dto";
import { submitMenuLink } from "./menu-form.server";

export function MenuLinkForm({
  menuType,
  menuId,
  onClose,
  initialValues,
}: {
  menuType: MenuType;
  menuId: string;
  onClose: () => void;
  initialValues?: Partial<AddMenuLinkFormInput>;
}) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<AddMenuLinkFormInput, unknown, AddMenuLinkSchema>({
    resolver: zodResolver(addMenuLinkSchema),
    defaultValues: {
      id: initialValues?.id,
      name: initialValues?.name ?? "",
      url: initialValues?.url ?? "",
      urlType: initialValues?.urlType ?? "internalPage",
      isVisible: initialValues?.isVisible ?? true,
      newTab: initialValues?.newTab ?? false,
      parentId:
        initialValues?.parentId === undefined ? null : initialValues.parentId,
      order: initialValues?.order,
    },
  });

  const onSubmit = async (data: AddMenuLinkSchema) => {
    startTransition(async () => {
      onClose?.();
      const result = await submitMenuLink({
        menuLink: data,
        menuId,
        menuType,
      });
      if (!result.success) {
        toast.error("Failed to submit menu link");
        return;
      }
      toast.success("Menu link submitted successfully");
      form.reset();
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <FormInput
          className="bg-white"
          control={form.control}
          disabled={isPending}
          label="Name"
          name="name"
          placeholder="Enter name"
          required
        />
        <div
          className={cn(
            "grid grid-cols-2 gap-4",
            (!form.watch("urlType") || form.watch("urlType") === "newPage") &&
              "grid-cols-1"
          )}
        >
          <FormSelect
            control={form.control}
            disabled={isPending}
            label="URL Type"
            name="urlType"
            options={[
              { label: "Internal Page", value: "internalPage" },
              { label: "External Page", value: "externalPage" },
            ]}
            placeholder="Select URL Type"
          />
          {form.watch("urlType") === "externalPage" && (
            <FormInput
              className="bg-white"
              control={form.control}
              disabled={isPending}
              label="External URL"
              name="url"
              placeholder="https://example.com"
            />
          )}
          {form.watch("urlType") === "internalPage" && (
            <Controller
              control={form.control}
              name="url"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm" htmlFor="url">
                    Label
                  </FieldLabel>

                  <LinkSelector
                    disabled={isPending}
                    onChange={field.onChange}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}
        </div>
        <FormCheckbox
          control={form.control}
          disabled={isPending}
          label="New Tab"
          name="newTab"
        />
        <div className="flex items-center gap-4 ">
          <Button
            className="flex-1 h-10"
            disabled={isPending}
            onClick={onClose}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button className="flex-1 h-10" disabled={isPending} type="submit">
            {isPending && <Spinner className="size-4 animate-spin" />}
            Save
          </Button>
        </div>
      </div>
    </form>
  );
}
