import { CloudUploadIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { cn, getPublicUrl } from "@/lib/utils";

export function UploadPreview({
  previewUrl,
  className,
}: {
  previewUrl?: string | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center mb-4 w-full rounded-lg border-2 border-dashed border-primary bg-primary-100 p-4 py-8 dark:border-gray-600 dark:bg-gray-700",
        className || ""
      )}
    >
      {previewUrl ? (
        <Image
          alt="preview image"
          className=" object-contain w-auto max-h-full"
          height={200}
          src={getPublicUrl(previewUrl, "studio")}
          width={1200}
        />
      ) : (
        <div className="w-full">
          <div className="flex flex-col items-center justify-center space-y-2">
            <HugeiconsIcon icon={CloudUploadIcon} strokeWidth={2} />
            <p className="text-base text-primary font-semibold dark:text-gray-400">
              Drag and drop cover image here or click to upload{" "}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
