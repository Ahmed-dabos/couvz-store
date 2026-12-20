"use client";
import {
  AddIcon,
  Calendar01Icon,
  Delete02Icon,
  Edit02Icon,
  File01Icon,
  LinkSquare02Icon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format, parseISO } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { SearchFilter } from "@/components/dashboard/filters/search-filter";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import type { Page } from "@/db/types/models.types";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn, getPublicUrl } from "@/lib/utils";
import { deletePage, togglePageStatus } from "./pages.server";

export function PagesControls() {
  const { getParam, setParams } = useUrlParams();
  const currentTab = getParam("tab") || "all";

  const tabConfig = [
    {
      label: "All",
      value: "all",
    },
    {
      label: "Published",
      value: "published",
    },
    {
      label: "Draft",
      value: "draft",
    },
    {
      label: "Archived",
      value: "archived",
    },
  ];

  function handleTabChange(value: string) {
    setParams({ tab: value, page: "" }, { isServer: true });
  }
  return (
    <div className="w-full py-4">
      <div className="w-full flex items-center gap-4">
        <div className="flex items-center gap-2">
          {tabConfig.map((tab) => (
            <Button
              key={tab.value}
              onClick={() => handleTabChange(tab.value)}
              variant={currentTab === tab.value ? "default" : "outline"}
            >
              {tab.label}
            </Button>
          ))}
        </div>
        <Suspense fallback={<Spinner />}>
          <SearchFilter
            className="w-full sm:w-full"
            isServer
            placeholder="Search pages by name, slug..."
          />
        </Suspense>
        <Button render={<Link href="/dashboard/pages/new" />}>
          <HugeiconsIcon icon={AddIcon} strokeWidth={2} />
          Add New Page
        </Button>
      </div>
    </div>
  );
}

export function PagesControlsSkeleton() {
  return (
    <div className="w-full py-4">
      <div className="w-full flex items-center gap-4">
        {/* Tab buttons skeleton */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-16 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
          <Skeleton className="h-9 w-14 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>

        {/* Search input skeleton */}
        <Skeleton className="h-9 w-full rounded-md" />

        {/* Add button skeleton */}
        <Skeleton className="h-9 w-36 rounded-md shrink-0" />
      </div>
    </div>
  );
}

export function PagesSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mt-7 grid grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          className="flex items-center p-4 border rounded-xl bg-white gap-4 hover:shadow-sm transition-shadow"
          key={index}
        >
          {/* Cover Image Skeleton */}
          <div className="shrink-0">
            <Skeleton className="w-36 h-36 rounded-lg" />
          </div>

          {/* Content Skeleton */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* Title and Status Badge */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>

            {/* Meta Information */}
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-32" />
              <div className="w-px h-4 bg-neutral-200" />
              <Skeleton className="h-4 w-20" />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-9 rounded-md" />
              <Skeleton className="h-9 w-9 rounded-md" />
              <Skeleton className="h-9 w-9 rounded-md" />
              <div className="w-px h-6 bg-neutral-200 mx-1" />
              <Skeleton className="h-9 w-24 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PagesCard({ page }: { page: Page }) {
  const [mode, setMode] = useState<"delete" | "toggle" | null>(null);
  const { openDialog } = useConfirmDialog();

  const handleDelete = () => {
    openDialog({
      title: "Delete Page",
      description:
        "Are you sure you want to delete this page? This action cannot be undone.",
      variant: "destructive",
      confirm: "Delete",
      toastMessages: {
        loading: "Deleting page...",
        success: "Page deleted successfully",
        error: "Failed to delete page",
      },
      onConfirm: async () => {
        setMode("delete");
        const result = await deletePage(page.id);
        if (result.error) {
          throw new Error(result.error);
        }
        setMode(null);
      },
    });
  };

  const handleToggleStatus = (checked: boolean) => {
    const newStatus = checked ? "published" : "archived";
    openDialog({
      title: checked ? "Activate Page" : "Archive Page",
      description: checked
        ? "Are you sure you want to activate this page?"
        : "Are you sure you want to archive this page?",
      variant: checked ? "success" : "warning",
      confirm: checked ? "Activate" : "Archive",
      toastMessages: {
        loading: checked ? "Activating page..." : "Archiving page...",
        success: `Page ${checked ? "activated" : "archived"} successfully`,
        error: "Failed to update status",
      },
      onConfirm: async () => {
        setMode("toggle");
        const result = await togglePageStatus({
          id: page.id,
          status: newStatus,
        });
        if (result.error) {
          throw new Error(result.error);
        }

        setMode(null);
      },
    });
  };

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), "dd MMM yyyy");
    } catch {
      return "N/A";
    }
  };

  const isPublished = page.status === "published";

  return (
    <div className="flex items-center p-4 border rounded-xl bg-white gap-4 mb-4 min-w-[500px] hover:shadow-sm transition-shadow">
      {/* Cover Image or Placeholder */}
      <div className="shrink-0">
        {page.image ? (
          <Image
            alt={page.name}
            className="w-36 h-36 object-cover aspect-square rounded-lg border-2 border-neutral-100"
            height={140}
            src={getPublicUrl(page.image, "studio")}
            width={140}
          />
        ) : (
          <div className="w-36 h-36 aspect-square rounded-lg border-2 border-dashed border-neutral-200 flex items-center justify-center bg-neutral-50">
            <HugeiconsIcon icon={File01Icon} strokeWidth={2} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title and Status Badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-neutral-900 truncate">
              {page.name}
            </h3>
            <p className="text-sm text-neutral-500 mt-0.5">/{page.slug}</p>
          </div>
          <div className="flex items-center flex-wrap gap-1">
            <Badge
              className={cn(
                "uppercase text-xs font-medium",
                page.status === "published" &&
                  "bg-green-100 text-green-700 hover:bg-green-100",
                page.status === "draft" &&
                  "bg-amber-100 text-amber-700 hover:bg-amber-100",
                page.status === "archived" &&
                  "bg-gray-100 text-gray-700 hover:bg-gray-100"
              )}
              variant={
                page.status === "published"
                  ? "default"
                  : page.status === "draft"
                    ? "secondary"
                    : "outline"
              }
            >
              {page.status}
            </Badge>
          </div>
        </div>

        {/* Meta Information */}
        <div className="flex items-center gap-3 text-sm text-neutral-600 mb-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon icon={Calendar01Icon} strokeWidth={2} />
            <span className="text-xs">
              Updated:{" "}
              <span className="font-medium">
                {formatDate(page.updatedAt || page.createdAt)}
              </span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 w-9 p-0 rounded-md border border-neutral-200 hover:border-neutral-300"
            )}
            href={`/${page.slug}`}
            target="_blank"
          >
            <HugeiconsIcon icon={LinkSquare02Icon} strokeWidth={2} />
          </Link>
          <Link
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 w-9 p-0 rounded-md border border-neutral-200 hover:border-neutral-300"
            )}
            href={`/dashboard/pages/${page.id}`}
          >
            <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
          </Link>
          <Button
            className={cn(
              "h-9 w-9 p-0 rounded-md border border-neutral-200 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors"
            )}
            disabled={mode === "delete"}
            onClick={handleDelete}
            size="sm"
            variant="ghost"
          >
            {mode === "delete" ? (
              <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} />
            ) : (
              <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
            )}
          </Button>

          <div className="w-px h-6 bg-neutral-200 mx-1" />

          {/* Toggle Status */}
          <Button
            className={cn(
              "flex items-center gap-2 px-3 rounded-lg bg-primary/5 hover:bg-primary/10 border border-primary/20"
            )}
            disabled={mode === "toggle"}
            onClick={() => handleToggleStatus(!isPublished)}
            size="sm"
            variant="ghost"
          >
            {mode === "toggle" ? (
              <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} />
            ) : (
              <Switch
                checked={isPublished}
                className="scale-75 data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary/50"
                onCheckedChange={handleToggleStatus}
              />
            )}
            <Label className="text-xs font-medium text-neutral-700 cursor-pointer uppercase">
              {isPublished ? "Published" : "Archived"}
            </Label>
          </Button>
        </div>
      </div>
    </div>
  );
}
