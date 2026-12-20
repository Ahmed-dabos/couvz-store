"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Alert02Icon,
  Cancel01Icon,
  CloudUploadIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  cn,
  generateImageName,
  getPublicUrl,
  getTodayDate,
  validateImage,
} from "@/lib/utils";
import { createClient } from "@/supabase/client";

export type MultiFileItem = {
  id: string;
  progress: number;
  file?: File;
  preview?: string;
  liveSource: string | null;
  isUploaded: boolean;
};

export type MultiFilePreviewOptions = {
  hideDefaultBtn?: boolean;
  variant?: "grid" | "horizontal";
  label?: string;
  showConditionDescription?: boolean;
};

export type MultiFileUploadProps = {
  value: string[];
  onChange: (paths: string[]) => void;
  className?: string;
  bucket?: string;
  placeholders?: {
    title?: string;
    subtitle?: string;
    condition?: string;
  };
  acceptableFormats?: Record<string, string[]>;
  previewOptions?: MultiFilePreviewOptions;
  maxFiles?: number;
  maxFileSize?: number;
  /** Path marked as featured (e.g. cover). Must be one of `value` paths. */
  featuredPath?: string | null;
  onFeaturedPathChange?: (path: string) => void;
};

const DEFAULT_ACCEPT: Record<string, string[]> = { "image/*": [] };

function pathsMatchOrder(a: string[], b: string[]) {
  if (a.length !== b.length) {
    return false;
  }
  return a.every((p, i) => p === b[i]);
}

function SortablePreview({
  item,
  bucket,
  radioName,
  hideDefaultBtn,
  featuredPath,
  onFeaturedPathChange,
  onRemove,
  removeDisabled,
}: {
  item: MultiFileItem;
  bucket: string;
  radioName: string;
  hideDefaultBtn?: boolean;
  featuredPath?: string | null;
  onFeaturedPathChange?: (path: string) => void;
  onRemove: () => void;
  removeDisabled: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (item.liveSource) {
    return (
      <div
        className={cn(
          "relative rounded-md border border-border bg-white p-2",
          isDragging && "z-10 bg-muted/50 shadow-md"
        )}
        ref={setNodeRef}
        style={style}
      >
        <div className="relative touch-none" {...attributes} {...listeners}>
          <AspectRatio className="relative" ratio={4 / 3}>
            <Image
              alt=""
              className="object-cover"
              fill
              sizes="(max-width: 768px) 100vw, 200px"
              src={getPublicUrl(item.liveSource, bucket)}
              unoptimized
            />
          </AspectRatio>
          <button
            className="absolute -right-1 -top-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-destructive text-destructive-foreground transition-opacity hover:opacity-90"
            disabled={removeDisabled}
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            type="button"
          >
            <HugeiconsIcon
              className="size-3.5"
              icon={Cancel01Icon}
              strokeWidth={2}
            />
          </button>
        </div>
        {!hideDefaultBtn && onFeaturedPathChange && item.liveSource ? (
          <div className="mt-2 flex items-center gap-2">
            <input
              checked={featuredPath === item.liveSource}
              className="size-4 accent-primary"
              id={`featured-${item.id}`}
              name={radioName}
              onChange={() => onFeaturedPathChange(item.liveSource as string)}
              type="radio"
            />
            <Label className="font-normal" htmlFor={`featured-${item.id}`}>
              Cover image
            </Label>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative rounded-md border border-border bg-white p-2",
        isDragging && "z-10 bg-muted/50 shadow-md"
      )}
      ref={setNodeRef}
      style={style}
    >
      <div className="relative touch-none" {...attributes} {...listeners}>
        <AspectRatio className="relative" ratio={4 / 3}>
          {item.preview ? (
            <Image
              alt=""
              className="object-cover"
              fill
              src={item.preview}
              unoptimized
            />
          ) : null}
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <HugeiconsIcon
              className="size-8 animate-spin text-primary"
              icon={Loading03Icon}
              strokeWidth={2}
            />
          </div>
        </AspectRatio>
      </div>
    </div>
  );
}

export function MultiFileUpload({
  value,
  onChange,
  className,
  bucket = "studio",
  placeholders,
  acceptableFormats = DEFAULT_ACCEPT,
  previewOptions,
  maxFiles,
  maxFileSize = 5 * 1024 * 1024,
  featuredPath,
  onFeaturedPathChange,
}: MultiFileUploadProps) {
  const supabase = useMemo(() => createClient(), []);
  const radioGroupId = useId();
  const dropzoneInputId = useId();
  const featuredRadioName = `multi-file-featured-${radioGroupId}`;

  const [fileItems, setFileItems] = useState<MultiFileItem[]>(() =>
    value.map((path) => ({
      id: path,
      progress: 0,
      liveSource: path,
      isUploaded: true,
    }))
  );

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFileItems((prev) => {
      const pending = prev.filter((p) => !p.isUploaded);
      const uploadedPaths = prev
        .filter((p) => p.isUploaded && p.liveSource)
        .map((p) => p.liveSource as string);
      if (pathsMatchOrder(uploadedPaths, value)) {
        return prev;
      }
      const uploaded = value.map((path) => ({
        id: path,
        progress: 0,
        liveSource: path,
        isUploaded: true,
      }));
      return [...uploaded, ...pending];
    });
  }, [value]);

  const limitReached = maxFiles !== undefined && fileItems.length >= maxFiles;

  const removeItem = useCallback(
    (id: string) => {
      setFileItems((prev) => {
        const next = prev.filter((p) => {
          if (p.id !== id) {
            return true;
          }
          if (p.preview?.startsWith("blob:")) {
            URL.revokeObjectURL(p.preview);
          }
          return false;
        });
        const paths = next
          .filter((p) => p.isUploaded && p.liveSource)
          .map((p) => p.liveSource as string);
        onChange(paths);
        return next;
      });
    },
    [onChange]
  );

  const handleUpload = useCallback(
    async (file: File, tempId: string): Promise<string | null> => {
      const folderName = getTodayDate();
      const uniqueFileName = generateImageName(file, folderName);

      try {
        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(uniqueFileName, file, { upsert: false });

        if (error) {
          throw error;
        }

        const path = data.path;

        setFileItems((prev) => {
          const next = prev.map((item) =>
            item.id === tempId
              ? {
                  ...item,
                  id: path,
                  liveSource: path,
                  isUploaded: true,
                  file: undefined,
                  preview: undefined,
                }
              : item
          );
          const paths = next
            .filter((p) => p.isUploaded && p.liveSource)
            .map((p) => p.liveSource as string);
          onChange(paths);
          return next;
        });

        return path;
      } catch {
        setFileItems((prev) => prev.filter((item) => item.id !== tempId));
        toast.error(`Upload failed for ${file.name}.`);
        return null;
      }
    },
    [bucket, onChange, supabase]
  );

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (maxFiles && fileItems.length >= maxFiles) {
        toast.warning("Upload limit reached", {
          description: `You can upload up to ${maxFiles} file(s).`,
        });
        return;
      }

      const existingNames = fileItems.map((f) =>
        (f.file?.name ?? f.liveSource?.split("/").pop() ?? "").toLowerCase()
      );
      const duplicateFiles = acceptedFiles.filter((file) =>
        existingNames.includes(file.name.toLowerCase())
      );
      let filesToProcess = acceptedFiles;
      if (duplicateFiles.length > 0) {
        toast.error("Duplicate file", {
          description:
            duplicateFiles.length === 1
              ? `${duplicateFiles[0]?.name} is already added.`
              : `${duplicateFiles.length} files are already in the list.`,
        });
        filesToProcess = acceptedFiles.filter(
          (file) => !existingNames.includes(file.name.toLowerCase())
        );
      }

      if (filesToProcess.length === 0) {
        return;
      }

      const availableSlots = maxFiles
        ? maxFiles - fileItems.length
        : filesToProcess.length;
      const sliced = maxFiles
        ? filesToProcess.slice(0, availableSlots)
        : filesToProcess;

      const validationResults = await Promise.all(
        sliced.map(async (file) => {
          try {
            await validateImage(file, {
              validFormats: Object.keys(acceptableFormats),
              maxsize: maxFileSize,
            });
            return { file, ok: true as const };
          } catch (e) {
            return {
              file,
              ok: false as const,
              message: e instanceof Error ? e.message : "Invalid file",
            };
          }
        })
      );

      const validFiles: File[] = [];
      for (const r of validationResults) {
        if (r.ok) {
          validFiles.push(r.file);
        } else {
          toast.error(r.message);
        }
      }

      if (validFiles.length === 0) {
        return;
      }

      setBusy(true);
      const newItems: MultiFileItem[] = validFiles.map((file) => {
        const tempId =
          globalThis.crypto?.randomUUID?.() ??
          `temp-${Date.now()}-${file.name}`;
        return {
          id: tempId,
          progress: 0,
          file,
          preview: URL.createObjectURL(file),
          liveSource: null,
          isUploaded: false,
        };
      });

      setFileItems((prev) => [...prev, ...newItems]);

      try {
        await Promise.all(
          newItems.map((item, i) => {
            const file = validFiles[i];
            if (!file) {
              return Promise.resolve(null);
            }
            return handleUpload(file, item.id);
          })
        );
      } finally {
        setBusy(false);
      }
    },
    [acceptableFormats, fileItems, handleUpload, maxFileSize, maxFiles]
  );

  const { getRootProps, getInputProps } = useDropzone({
    accept: acceptableFormats,
    disabled: limitReached || busy,
    onDrop,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) {
        return;
      }
      setFileItems((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        if (oldIndex < 0 || newIndex < 0) {
          return items;
        }
        const next = arrayMove(items, oldIndex, newIndex);
        const paths = next
          .filter((i) => i.isUploaded && i.liveSource)
          .map((i) => i.liveSource as string);
        onChange(paths);
        return next;
      });
    },
    [onChange]
  );

  const sortableIds = fileItems.map((f) => f.id);

  const gridClass =
    previewOptions?.variant === "horizontal"
      ? "grid-cols-1"
      : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  const showFeatured =
    Boolean(onFeaturedPathChange) && !previewOptions?.hideDefaultBtn;

  return (
    <div className="h-full">
      <div
        {...getRootProps({
          onClick: limitReached ? (e) => e.preventDefault() : undefined,
        })}
        className={cn(
          "relative flex min-h-64 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary py-6",
          limitReached || busy
            ? "cursor-not-allowed border-muted bg-muted/50 text-muted-foreground"
            : "cursor-pointer bg-primary/5 hover:bg-primary/10",
          className
        )}
      >
        {limitReached ? (
          <div className="space-y-2 text-center">
            <HugeiconsIcon
              className="mx-auto size-12 text-amber-500"
              icon={Alert02Icon}
              strokeWidth={1.5}
            />
            <p className="text-sm font-medium">Upload limit reached</p>
            <p className="text-sm text-muted-foreground">
              You can upload up to {maxFiles} file(s).
            </p>
          </div>
        ) : (
          <div className="space-y-2 text-center">
            <HugeiconsIcon
              className="mx-auto size-14 text-primary"
              icon={CloudUploadIcon}
              strokeWidth={1.5}
            />
            <p className="text-sm font-semibold text-primary">
              {placeholders?.title ?? "Drag and drop images here"}
            </p>
            <p className="text-sm font-light text-muted-foreground">
              {placeholders?.subtitle ?? "or click to browse"}
              <br />
              <span className="mt-3 block">
                {placeholders?.condition ?? "PNG, JPG, WebP up to 5MB each."}
              </span>
            </p>
          </div>
        )}
      </div>
      <Input
        {...getInputProps()}
        accept={Object.entries(acceptableFormats)
          .map(([mimeType, extensions]) =>
            extensions.length > 0
              ? extensions.map((ext) => `.${ext}`).join(",")
              : mimeType
          )
          .join(", ")}
        className="hidden"
        disabled={limitReached || busy}
        id={dropzoneInputId}
        type="file"
      />
      {previewOptions?.showConditionDescription ? (
        <p className="mt-4 font-light text-sm text-muted-foreground">
          *{placeholders?.condition ?? "PNG, JPG, WebP up to 5MB each."}
        </p>
      ) : null}

      {fileItems.length > 0 ? (
        <div className="mt-7">
          {previewOptions?.label ? (
            <span className="mb-2 flex select-none items-center gap-2 font-medium text-foreground text-sm leading-none">
              {previewOptions.label}
            </span>
          ) : null}
          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            sensors={sensors}
          >
            <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
              <div className={cn("grid gap-4", gridClass)}>
                {fileItems.map((item) => (
                  <SortablePreview
                    bucket={bucket}
                    featuredPath={featuredPath}
                    hideDefaultBtn={!showFeatured}
                    item={item}
                    key={item.id}
                    onFeaturedPathChange={onFeaturedPathChange}
                    onRemove={() => removeItem(item.id)}
                    radioName={featuredRadioName}
                    removeDisabled={busy}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      ) : null}
    </div>
  );
}
