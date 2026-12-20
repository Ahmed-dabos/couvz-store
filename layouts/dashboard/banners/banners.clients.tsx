"use client";

import {
  Delete02Icon,
  Edit03Icon,
  PlusSignCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DialogWrapper } from "@/components/wrappers/dialog-wrapper";
import type { PlatformBanner } from "@/db/types/models.types";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { deleteBanner, toggleBannerAction } from "./banners.server";
import { BannersForm } from "./banners-form/banners-form";

export function BannerDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DialogWrapper
      onOpenChange={setIsOpen}
      open={isOpen}
      title="Create New Banner"
      trigger={
        <Button>
          <HugeiconsIcon icon={PlusSignCircleIcon} strokeWidth={2} />
          Add Banner
        </Button>
      }
    >
      <BannersForm
        onCancel={() => setIsOpen(false)}
        onSuccess={() => setIsOpen(false)}
      />
    </DialogWrapper>
  );
}

export function TableActions({ banner }: { banner: PlatformBanner }) {
  const openDialog = useConfirmDialog((state) => state.openDialog);
  const [loading, setLoading] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = () => {
    openDialog({
      title: "Delete banner",
      description:
        "Are you sure you want to delete this banner? This action cannot be undone.",
      variant: "destructive",
      toastMessages: {
        success: "Banner deleted",
        error: "Failed to delete banner",
      },
      onConfirm: async () => {
        setLoading(true);
        const { success } = await deleteBanner(banner.id);
        setLoading(false);
        if (!success) throw new Error("Failed to delete banner");
      },
    });
  };

  const handleToggle = () => {
    const newStatus = banner.status === "published" ? "draft" : "published";
    const isActivating = newStatus === "published";

    openDialog({
      title: isActivating ? "Publish banner" : "Unpublish banner",
      confirm: isActivating ? "Publish" : "Unpublish",
      variant: "warning",
      toastMessages: {
        success: isActivating ? "Banner published" : "Banner unpublished",
        error: isActivating
          ? "Failed to publish banner"
          : "Failed to unpublish banner",
      },
      onConfirm: async () => {
        setLoading(true);
        const { success } = await toggleBannerAction(banner.id, newStatus);
        setLoading(false);
        if (!success) throw new Error("Failed to toggle banner");
      },
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={banner.status === "published"}
        className="ml-2"
        disabled={loading}
        onCheckedChange={handleToggle}
      />

      <DialogWrapper
        onOpenChange={setIsEditOpen}
        open={isEditOpen}
        title="Edit Banner"
        trigger={
          <Button
            className="h-8 w-8"
            disabled={loading}
            size="icon"
            variant="ghost"
          >
            <HugeiconsIcon icon={Edit03Icon} strokeWidth={2} />
          </Button>
        }
      >
        <BannersForm
          banner={banner}
          onCancel={() => setIsEditOpen(false)}
          onSuccess={() => setIsEditOpen(false)}
        />
      </DialogWrapper>

      <Button
        className="h-8 w-8 text-destructive hover:text-destructive"
        disabled={loading}
        onClick={handleDelete}
        size="icon"
        variant="ghost"
      >
        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
      </Button>
    </div>
  );
}
