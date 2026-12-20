"use client";

import {
  Delete02Icon,
  Edit02Icon,
  LinkSquare02Icon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Product } from "@/db/types/models.types";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { cn, formatLabel } from "@/lib/utils";
import {
  deleteProductAction,
  toggleProductStatusAction,
} from "../products.server";

export function ProductCardActions({ product }: { product: Product }) {
  const [action, setAction] = useState<"delete" | "toggle" | null>(null);
  const { openDialog } = useConfirmDialog();
  const handleDelete = () => {
    openDialog({
      title: "Delete product",
      description:
        "Are you sure you want to delete this product? This cannot be undone.",
      variant: "destructive",
      onConfirm: async () => {
        setAction("delete");
        const res = await deleteProductAction(product.id);
        if (res.success) {
          toast.success("Product deleted");
        } else {
          toast.error(res.error ?? "Failed to delete product");
        }
        setAction(null);
      },
    });
  };

  const handleToggleStatus = (checked: boolean) => {
    openDialog({
      title: checked ? "Publish" : "Unpublish",
      description: checked
        ? "Are you sure you want to publish this blog?"
        : "Are you sure you want to unpublish this blog?",
      variant: checked ? "success" : "destructive",
      onConfirm: async () => {
        setAction("toggle");
        const res = await toggleProductStatusAction(
          product.id,
          checked ? "published" : "draft"
        );
        if (res.success) {
          toast.success("Blog status updated successfully");
        } else {
          toast.error(res.error || "Failed to update blog status");
        }
        setAction(null);
      },
    });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "h-9 w-9 rounded-md border border-neutral-200 p-0 hover:border-neutral-300"
        )}
        href={`/product/${product.slug}`}
        rel="noopener noreferrer"
        target="_blank"
      >
        <HugeiconsIcon
          className="size-4"
          icon={LinkSquare02Icon}
          strokeWidth={2}
        />
      </Link>
      <Link
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "h-9 w-9 rounded-md border border-neutral-200 p-0 hover:border-neutral-300"
        )}
        href={`/dashboard/products/${product.id}`}
      >
        <HugeiconsIcon className="size-4" icon={Edit02Icon} strokeWidth={2} />
      </Link>
      <Button
        className="h-9 w-9 rounded-md border border-neutral-200 p-0 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
        disabled={action === "delete"}
        onClick={handleDelete}
        size="sm"
        variant="ghost"
      >
        {action === "delete" ? (
          <HugeiconsIcon
            className="size-4 animate-spin"
            icon={Loading03Icon}
            strokeWidth={2}
          />
        ) : (
          <HugeiconsIcon
            className="size-4"
            icon={Delete02Icon}
            strokeWidth={2}
          />
        )}
      </Button>
      <div
        className={cn(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/20",
          action === "toggle" && "opacity-70 pointer-events-none"
        )}
      >
        {action === "toggle" ? (
          <HugeiconsIcon
            className="size-4 animate-spin"
            icon={Loading03Icon}
            strokeWidth={2}
          />
        ) : (
          <Switch
            checked={product.status === "published"}
            className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary/50"
            disabled={action === "delete"}
            onCheckedChange={handleToggleStatus}
          />
        )}
        <span className="text-xs font-medium text-neutral-700 uppercase">
          {formatLabel(product.status)}
        </span>
      </div>
    </div>
  );
}
