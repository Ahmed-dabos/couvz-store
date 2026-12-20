"use client";

import type { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";
import * as tus from "tus-js-client";
import { getSession } from "@/actions/auth.actions";
import { SUPABASE_PROJECT_ID } from "@/constants";
import type { FileInfo } from "@/types";

// Initialize Supabase client

// Type definitions
export type FileWithProgress = {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "completed" | "error";
  path?: string;
  error?: string;
};

export type UploadProgress = {
  totalFiles: number;
  completedFiles: number;
  filesWithProgress: FileWithProgress[];
  overallProgress: number;
};

/**
 * Uploads a single file to Supabase Storage using TUS protocol
 */
export const uploadFile = async (
  bucketName: string,
  fileName: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> => {
  const session = await getSession();

  if (!session) {
    throw new Error("No active session found");
  }

  const contentType = file.type || "application/octet-stream";

  return new Promise<string>((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: `https://${SUPABASE_PROJECT_ID}.supabase.co/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10_000, 20_000],
      headers: {
        authorization: `Bearer ${session.access_token}`,
        "x-upsert": "true",
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName,
        objectName: fileName,
        contentType,
        cacheControl: "3600",
      },
      chunkSize: 6 * 1024 * 1024, // 6MB chunks as required by Supabase
      onError: (error) => {
        console.error("Upload failed:", error);
        reject(error);
      },
      onProgress: (bytesUploaded, bytesTotal) => {
        const percentage = (bytesUploaded / bytesTotal) * 100;
        if (onProgress) {
          onProgress(percentage);
        }
      },
      onSuccess: () => {
        const filePath = `${fileName}`;
        resolve(filePath);
      },
    });

    // Fix the type error with previousUploads
    upload.findPreviousUploads().then((previousUploads) => {
      if (previousUploads && previousUploads.length > 0) {
        // Add a non-null assertion or additional check
        const firstUpload = previousUploads[0];
        if (firstUpload) {
          upload.resumeFromPreviousUpload(firstUpload);
        }
      }
      upload.start();
    });
  });
};

/**
 * Helper function to handle file uploads with progress tracking and toasts
 */
export const handleFileUploads = async (
  files: File[] | undefined,
  setUploadProgress: Dispatch<SetStateAction<UploadProgress | null>>,
  bucket?: string
): Promise<FileInfo[]> => {
  if (!files || files.length === 0) {
    return [];
  }

  const uploadToastId = toast.loading("Preparing to upload files...");

  try {
    toast.loading("Uploading files...", { id: uploadToastId });

    const totalFiles = files.length;
    let completedFiles = 0;
    let overallProgress = 0;

    // Initialize progress tracking
    const filesWithProgress: FileWithProgress[] = files.map((file) => ({
      file,
      progress: 0,
      status: "pending",
    }));

    // Initial progress update
    setUploadProgress({
      totalFiles,
      completedFiles,
      filesWithProgress: [...filesWithProgress],
      overallProgress: 0,
    });

    // Handle individual file uploads
    const uploadPromises = files.map(async (file, index) => {
      // Generate filename
      const timestamp = Date.now();
      const fileExt = file.name.split(".").pop() || ""; // Add fallback for undefined
      const sanitizedName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9]/g, "_")
        .toLowerCase();
      const fileName = `${sanitizedName}_${timestamp}.${fileExt}`;

      // Create a safe reference to the file progress object
      // This will avoid TypeScript errors with array indexing
      const fileProgress = filesWithProgress[index];
      if (!fileProgress) {
        throw new Error(`File progress not found for index ${index}`);
      }

      // Update status using the safe reference
      fileProgress.status = "uploading";
      updateProgress();

      try {
        // Upload file
        const filePath = await uploadFile(
          bucket || "tasks",
          fileName,
          file,
          (progress) => {
            // Use the safe reference instead of array indexing
            fileProgress.progress = progress;
            updateProgress();
          }
        );

        // Mark as completed - using the safe reference
        fileProgress.status = "completed";
        fileProgress.path = filePath;
        fileProgress.progress = 100;
        completedFiles++;
        updateProgress();

        return {
          path: filePath,
          ext: fileExt,
          name: file.name,
          size: file.size,
        };
      } catch (error) {
        // Handle error - using the safe reference
        fileProgress.status = "error";
        fileProgress.error =
          error instanceof Error ? error.message : "Upload failed";
        updateProgress();
        throw error;
      }
    });

    // Update progress helper
    function updateProgress() {
      // Avoid division by zero if totalFiles is 0
      if (totalFiles <= 0) return;

      const progressSum = filesWithProgress.reduce(
        (sum, file) => sum + file.progress,
        0
      );
      overallProgress = progressSum / totalFiles;

      setUploadProgress({
        totalFiles,
        completedFiles,
        filesWithProgress: [...filesWithProgress],
        overallProgress,
      });

      // Update toast
      const progressMessage = `Uploading files: ${Math.round(overallProgress)}% (${completedFiles}/${totalFiles})`;
      toast.loading(progressMessage, { id: uploadToastId });
    }

    // Wait for all uploads
    const results = await Promise.all(uploadPromises);
    toast.success("Files uploaded successfully!", { id: uploadToastId });
    return results;
  } catch (error) {
    toast.error(
      `Error uploading files: ${error instanceof Error ? error.message : "Unknown error"}`,
      {
        id: uploadToastId,
      }
    );
    throw error;
  }
};
