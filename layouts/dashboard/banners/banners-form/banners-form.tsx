"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormCheckbox } from "@/components/inputs/form-checkbox";
import { FormColorInput } from "@/components/inputs/form-color-input";
import { FormInput } from "@/components/inputs/form-input";
import { FormTextarea } from "@/components/inputs/form-textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { PlatformBanner } from "@/db/types/models.types";
import type { BannerFormValues } from "./banners-form.dto";
import { bannerFormSchema } from "./banners-form.dto";
import { addBannerAction, updateBannerAction } from "./banners-form.server";

const FORM_ID = "banner-form";

interface BannersFormProps {
  banner?: PlatformBanner;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function BannersForm({ banner, onSuccess, onCancel }: BannersFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEditMode = !!banner;

  const form = useForm<BannerFormValues>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: {
      content: banner?.content ?? "",
      backgroundColor: banner?.backgroundColor ?? "#7B57FC",
      textColor: banner?.textColor ?? "#FFFFFF",
      linkUrl: banner?.linkUrl ?? undefined,
      icon: banner?.icon ?? undefined,
      isDismissible: banner?.isDismissible ?? true,
    },
  });

  const onSubmit = (data: BannerFormValues) => {
    startTransition(async () => {
      const result = isEditMode
        ? await updateBannerAction({ data, bannerId: banner.id })
        : await addBannerAction(data);

      if (result.success) {
        toast.success(
          isEditMode
            ? "Banner updated successfully"
            : "Banner created successfully"
        );
        form.reset();
        onSuccess?.();
      } else {
        toast.error(
          (result as { error?: string }).error ?? "Something went wrong"
        );
      }
    });
  };

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
      <FormTextarea
        className="resize-none"
        control={form.control}
        description="The content of the banner"
        disabled={isPending}
        formId={FORM_ID}
        label="Banner content"
        name="content"
        placeholder="Enter the content of the banner"
        required
      />

      <FormInput
        control={form.control}
        description="Icon name to display alongside the banner text"
        disabled={isPending}
        formId={FORM_ID}
        label="Banner icon"
        name="icon"
        placeholder="e.g. info, warning"
      />

      <div className="grid grid-cols-2 gap-4">
        <FormColorInput
          control={form.control}
          disabled={isPending}
          formId={FORM_ID}
          label="Background color"
          name="backgroundColor"
        />
        <FormColorInput
          control={form.control}
          disabled={isPending}
          formId={FORM_ID}
          label="Text color"
          name="textColor"
        />
      </div>

      <FormInput
        control={form.control}
        description="Optional link when the banner is clicked"
        disabled={isPending}
        formId={FORM_ID}
        label="Banner URL"
        name="linkUrl"
        placeholder="https://..."
      />

      <FormCheckbox
        control={form.control}
        formId={FORM_ID}
        label="Allow users to dismiss this banner"
        name="isDismissible"
      />

      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button disabled={isPending} type="submit">
          {isPending && <Spinner />}
          {isEditMode ? "Update" : "Save"}
        </Button>
        {onCancel && (
          <Button
            disabled={isPending}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
