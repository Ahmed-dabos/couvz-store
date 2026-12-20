import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import slugify from "slugify";
import { toast } from "sonner";

import { getTodayDate } from "@/lib/utils";
import { createClient } from "@/supabase/client";

interface UseFileUploadProps {
  allowedTypes?: string[];
  bucket: string;
  defaultValue?: string | null;
  folderStructure?: (file: File) => string;
  maxSize?: number;
  onChange: (path: string) => void;
}

export const DEFAULT_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const DEFAULT_ALLOWED_TYPES = ["image/*", "application/pdf"];
export const FILE_UPLOAD_ERROR = "An error occurred while uploading the file.";
export const FILE_INVALID_TYPE = "Please choose a valid file type.";
export const FILE_SIZE_EXCEEDED =
  "Please select a file smaller than the maximum allowed size.";
export const FILE_UPLOAD_SUCCESS = "File uploaded successfully!";

export const useFileUpload = ({
  onChange,
  defaultValue,
  bucket,
  maxSize = DEFAULT_MAX_SIZE,
  allowedTypes = DEFAULT_ALLOWED_TYPES,
  folderStructure = (file) =>
    `${getTodayDate()}/${Date.now()}-${slugify(file.name)}`,
}: UseFileUploadProps) => {
  const [fileUrl, setFileUrl] = useState<string | null>(defaultValue || null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (defaultValue == null || defaultValue === "") {
      setFileUrl(null);
      setPreviewUrl((prev) => {
        if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
        return null;
      });
    } else {
      setFileUrl(defaultValue);
    }
  }, [defaultValue]);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setIsUploading(true);
      const file = acceptedFiles[0];

      if (!file) return;

      if (!allowedTypes.some((type) => file.type.match(type))) {
        toast.error(FILE_INVALID_TYPE);

        return;
      }

      if (file.size > maxSize) {
        toast.error(FILE_SIZE_EXCEEDED);

        return;
      }

      if (file.type.startsWith("image/")) {
        setPreviewUrl(URL.createObjectURL(file));
      }

      const uniqueFileName = folderStructure(file);
      const formData = new FormData();
      formData.append("file", file, uniqueFileName);

      try {
        const supabase = createClient();

        const result = await supabase.storage
          .from(bucket)
          .upload(uniqueFileName, formData, {
            upsert: false,
          });

        if (result.error) throw new Error(result.error.message);

        setPreviewUrl(null);
        setFileUrl(result.data?.fullPath);
        onChange(result.data?.path);

        toast.success(FILE_UPLOAD_SUCCESS);
      } catch {
        toast.error(FILE_UPLOAD_ERROR);
      } finally {
        setIsUploading(false);
      }
    },
    [onChange, bucket, maxSize, allowedTypes, folderStructure]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    multiple: false,
    maxFiles: 1,
    maxSize,
    accept: allowedTypes.reduce<Record<string, string[]>>((acc, type) => {
      acc[type] = [];
      return acc;
    }, {}),
  });

  return { fileUrl, previewUrl, getRootProps, getInputProps, isUploading };
};
