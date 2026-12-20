"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Delete02Icon, Edit03Icon } from "@hugeicons/core-free-icons";

import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  type Resolver,
  type UseFormReturn,
  useForm,
  useWatch,
} from "react-hook-form";
import { MarketingDialog } from "@/components/marketing-dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { PlatformPopup } from "@/db/types/models.types";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { getPublicUrl } from "@/lib/utils";
import { PopupForm } from "./popup-form";
import { type PopupFormValues, popupFormSchema } from "./popup-form/popup.dto";
import { deletePopupAction, togglePopupStatusAction } from "./popups.server";

export function PopupsFormWrapper({
  initialData,
}: {
  initialData?: PlatformPopup;
}) {
  const isEditing = !!initialData;

  const form = useForm<PopupFormValues, unknown, PopupFormValues>({
    resolver: zodResolver(popupFormSchema) as Resolver<PopupFormValues>,
    defaultValues: {
      designType: initialData?.designType || undefined,
      title: initialData?.title || "",
      content: initialData?.content || "",
      image: initialData?.image || undefined,
      button: initialData?.button || undefined,
      popupColor: initialData?.styles?.backgroundColor || "#FFFFFF",
      textColor: initialData?.styles?.textColor || "#000000",
      buttonColor: initialData?.styles?.buttonColor || "#7B57FC",
      buttonTextColor: initialData?.styles?.buttonTextColor || "#FFFFFF",
      displayDelay: initialData?.displayDelay || 0,
      showCountdown:
        (initialData?.metadata as { countdown?: boolean } | null)?.countdown ??
        false,
      limitDateRange: !!(initialData?.startDate || initialData?.endDate),
      startDate: initialData?.startDate
        ? new Date(initialData.startDate)
        : undefined,
      endDate: initialData?.endDate ? new Date(initialData.endDate) : undefined,
      displayFrequency:
        (initialData?.displayFrequency as PopupFormValues["displayFrequency"]) ??
        "once_per_session",
    },
  });
  return (
    <div className="w-full flex items-start justify-center gap-5">
      <div className="flex-1">
        <PopupForm
          form={form}
          isEditing={isEditing}
          popupId={initialData?.id}
        />
      </div>
      <div className="flex-1 sticky top-4 h-[calc(50vh+100px)]">
        <PopupFormPreview form={form} initialData={initialData} />
      </div>
    </div>
  );
}

export function PopupFormPreview({
  form,
  initialData,
}: {
  form: UseFormReturn<PopupFormValues>;
  initialData?: PlatformPopup;
}) {
  const [
    watchedDesignType,
    watchedTitle,
    watchedContent,
    watchedImage,
    watchedButton,
    watchedPopupColor,
    watchedTextColor,
    watchedButtonColor,
    watchedButtonTextColor,
  ] = useWatch({
    control: form.control,
    name: [
      "designType",
      "title",
      "content",
      "image",
      "button",
      "popupColor",
      "textColor",
      "buttonColor",
      "buttonTextColor",
    ],
  });

  const designType = watchedDesignType || initialData?.designType || "vertical";
  const title = watchedTitle || initialData?.title || "";
  const content = watchedContent || initialData?.content || "";
  const image = watchedImage || initialData?.image;
  const button = watchedButton || initialData?.button;
  const popupColor =
    watchedPopupColor || initialData?.styles?.backgroundColor || "#FFFFFF";
  const textColor =
    watchedTextColor || initialData?.styles?.textColor || "#000000";
  const buttonColor =
    watchedButtonColor || initialData?.styles?.buttonColor || "#7B57FC";
  const buttonTextColor =
    watchedButtonTextColor || initialData?.styles?.buttonTextColor || "#FFFFFF";

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  useEffect(() => {
    if (image && typeof image === "string") {
      setImageUrl(getPublicUrl(image, "studio"));
    } else {
      setImageUrl(null);
    }
  }, [image]);

  if (!(title || content || image)) {
    return (
      <div className="border rounded-lg p-7 w-full h-full bg-accent flex flex-col items-center justify-center">
        <p className="text-sm text-muted-foreground text-center">
          Fill in the popup form to see a live preview here.
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-7 w-full h-full bg-accent flex flex-col items-center justify-center overflow-auto">
      <MarketingDialog
        button={button}
        className="relative"
        content={content}
        designType={designType}
        image={imageUrl}
        isPreview={true}
        open={true}
        styles={{
          backgroundColor: popupColor,
          textColor,
          buttonColor,
          buttonTextColor,
        }}
        title={title}
      />
    </div>
  );
}

export function PopupActions({ popup }: { popup: PlatformPopup }) {
  const openDialog = useConfirmDialog((state) => state.openDialog);
  const [loading, setLoading] = useState<boolean>(false);

  const handleDelete = async () => {
    openDialog({
      title: "Delete popup",
      description:
        "Are you sure you want to delete this popup? This action cannot be undone.",
      variant: "destructive",
      toastMessages: {
        success: "Popup deleted",
        error: "Failed to delete popup",
      },
      onConfirm: async () => {
        setLoading(true);
        const { success } = await deletePopupAction(popup.id);
        setLoading(false);
        if (!success) {
          throw new Error("Failed to delete popup");
        }
      },
    });
  };

  const handleToggle = async () => {
    const newStatus = popup.status === "published" ? "draft" : "published";
    const isActivating = newStatus === "published";
    const actionText = isActivating ? "Publish popup" : "Unpublish popup";
    const confirmText = isActivating ? "Publish" : "Unpublish";

    openDialog({
      title: `${actionText}`,
      confirm: confirmText,
      variant: "warning",
      toastMessages: {
        success: isActivating ? "Popup activated" : "Popup deactivated",
        error: isActivating
          ? "Failed to activate popup"
          : "Failed to deactivate popup",
      },
      onConfirm: async () => {
        setLoading(true);
        const { success } = await togglePopupStatusAction(popup.id, newStatus);
        setLoading(false);
        if (!success) {
          throw new Error("Failed to toggle popup");
        }
      },
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={popup.status === "published"}
        className="ml-2"
        disabled={loading}
        onCheckedChange={handleToggle}
      />

      <Button size={"icon"} variant={"ghost"}>
        <Link href={`/dashboard/popups/${popup.id}`} prefetch={false}>
          <HugeiconsIcon icon={Edit03Icon} strokeWidth={2} />
        </Link>
      </Button>

      <Button
        className="h-8 w-8 text-destructive hover:text-destructive"
        disabled={loading}
        onClick={handleDelete}
        size="icon"
        title="Delete"
        variant="ghost"
      >
        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
      </Button>
    </div>
  );
}
