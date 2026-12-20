import { ASSET_TYPES, MIME_TYPES } from "./asset-dialog.constants";
import type { AssetType } from "./assets-dialog.types";

export function getFileType(mimeType: string): AssetType {
  if (MIME_TYPES.IMAGE.includes(mimeType)) return ASSET_TYPES.IMAGE;
  if (MIME_TYPES.VIDEO.includes(mimeType)) return ASSET_TYPES.VIDEO;
  if (MIME_TYPES.AUDIO.includes(mimeType)) return ASSET_TYPES.AUDIO;
  if (MIME_TYPES.DOCUMENT.includes(mimeType)) return ASSET_TYPES.DOCUMENT;
  return ASSET_TYPES.OTHER;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}

export function getFileExtension(filename: string): string {
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex === -1) return "";
  return filename.slice(lastDotIndex + 1);
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function isValidFileType(
  mimeType: string,
  acceptedTypes?: string[]
): boolean {
  if (!acceptedTypes || acceptedTypes.length === 0) return true;

  const fileType = getFileType(mimeType);
  return acceptedTypes.includes(fileType);
}

export function getFileIcon(type: string) {
  switch (type) {
    case ASSET_TYPES.IMAGE:
      return "Image";
    case ASSET_TYPES.VIDEO:
      return "Video";
    case ASSET_TYPES.AUDIO:
      return "Music";
    case ASSET_TYPES.DOCUMENT:
      return "FileText";
    default:
      return "File";
  }
}

export function sortAssets<
  T extends {
    name: string;
    createdAt: string;
    fileSize: number;
    mimeType: string;
  },
>(assets: T[], sortBy: string): T[] {
  const sorted = [...assets];

  switch (sortBy) {
    case "date_desc":
      return sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    case "date_asc":
      return sorted.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    case "name_asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "name_desc":
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    case "size_asc":
      return sorted.sort((a, b) => Number(a.fileSize) - Number(b.fileSize));
    case "size_desc":
      return sorted.sort((a, b) => Number(b.fileSize) - Number(a.fileSize));
    case "type_asc":
      return sorted.sort((a, b) =>
        getFileType(a.mimeType).localeCompare(getFileType(b.mimeType))
      );
    case "type_desc":
      return sorted.sort((a, b) =>
        getFileType(b.mimeType).localeCompare(getFileType(a.mimeType))
      );
    default:
      return sorted;
  }
}
