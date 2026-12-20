"use client";

import {
  Delete02Icon,
  Edit02Icon,
  LinkSquare02Icon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { SearchFilter } from "@/components/dashboard/filters/search-filter";
import { Button, buttonVariants } from "@/components/ui/button";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { cn } from "@/lib/utils";
import { deleteCollectionAction } from "./collections.server";

export function CollectionsControls() {
  return (
    <div className="w-full py-4">
      <div className="flex w-full items-center gap-4">
        <Suspense>
          <SearchFilter
            className="w-full sm:w-full"
            isServer
            placeholder="Search collections by name…"
          />
        </Suspense>
      </div>
    </div>
  );
}

export function CollectionCardActions({
  id,
  slug,
}: {
  id: string;
  slug: string;
}) {
  const [deleting, setDeleting] = useState(false);
  const { openDialog } = useConfirmDialog();

  const handleDelete = () => {
    openDialog({
      title: "Delete collection",
      description:
        "Are you sure you want to delete this collection? This cannot be undone.",
      variant: "destructive",
      onConfirm: async () => {
        setDeleting(true);
        const res = await deleteCollectionAction(id);
        if (!res.success) {
          throw new Error(res.error || "Failed to delete collection");
        }
        setDeleting(false);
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
        href={"/shop"}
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
        href={`/dashboard/collections/${id}`}
      >
        <HugeiconsIcon className="size-4" icon={Edit02Icon} strokeWidth={2} />
      </Link>
      <Button
        className="h-9 w-9 rounded-md border border-neutral-200 p-0 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
        disabled={deleting}
        onClick={handleDelete}
        size="sm"
        variant="ghost"
      >
        {deleting ? (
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
    </div>
  );
}
