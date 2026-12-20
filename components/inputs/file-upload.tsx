"use client";

import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { useFileUpload } from "@/hooks/use-file-upload";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  allowedTypes?: string[];
  bucket: string;
  children?: React.ReactNode;
  className?: string;
  defaultValue?: string | null;
  folderStructure?: (file: File) => string;
  inputId?: string;
  maxSize?: number;
  onChange: (path: string) => void;
  placeholderImage?: string;
  previewSize?: number;
}

export function FileUpload({
  onChange,
  defaultValue,
  bucket,
  maxSize,
  allowedTypes,
  folderStructure,
  previewSize = 128,
  placeholderImage = "/file-upload-placeholder.svg",
  inputId = "dropzone-file",
  className,
  children,
}: FileUploadProps) {
  const { fileUrl, previewUrl, getRootProps, getInputProps, isUploading } =
    useFileUpload({
      onChange,
      defaultValue,
      bucket,
      maxSize,
      allowedTypes,
      folderStructure,
    });

  const renderPreview = () => {
    if (previewUrl) {
      return (
        <div className="relative">
          <Image
            alt="File preview"
            className={"size-full object-cover"}
            height={previewSize}
            src={previewUrl}
            width={previewSize}
          />
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <HugeiconsIcon className="animate-spin" icon={Loading03Icon} />
          </div>
        </div>
      );
    }
    if (fileUrl) {
      return (
        <Image
          alt="Uploaded file"
          className={"size-full object-cover"}
          height={previewSize}
          src={fileUrl}
          unoptimized
          width={previewSize}
        />
      );
    }
    return (
      <Image
        alt="File upload placeholder"
        className={"size-full object-cover"}
        height={previewSize}
        src={placeholderImage}
        unoptimized
        width={previewSize}
      />
    );
  };

  return (
    <div className="relative">
      <div {...getRootProps()} className="relative">
        {children ? (
          children
        ) : (
          <div className="relative w-fit cursor-pointer">
            <div
              className={cn(
                "rounded-full size-32  border border-gray-400  overflow-hidden",
                className
              )}
            >
              {renderPreview()}
            </div>
            <span className="absolute -bottom-2 -left-2 w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Image
                alt="Upload icon"
                className="w-6 h-6"
                height={24}
                src="/icons/camera-icon.svg"
                width={24}
              />
            </span>
          </div>
        )}
      </div>
      {isUploading && (
        <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
          <HugeiconsIcon className="animate-spin" icon={Loading03Icon} />
        </div>
      )}
      <Input {...getInputProps()} className="hidden" id={inputId} />
    </div>
  );
}
