export const ASSET_TYPES = {
  IMAGE: "image",
  VIDEO: "video",
  AUDIO: "audio",
  DOCUMENT: "document",
  OTHER: "other",
} as const;

// Export the type for easier usage
export type AssetTypeConst = (typeof ASSET_TYPES)[keyof typeof ASSET_TYPES];

export const MIME_TYPES = {
  IMAGE: [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    "image/avif",
  ] as string[],
  VIDEO: [
    "video/mp4",
    "video/webm",
    "video/ogg",
    "video/quicktime",
  ] as string[],
  AUDIO: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"] as string[],
  DOCUMENT: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ] as string[],
} as const;

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const ACCEPTED_FILE_TYPES = {
  image: MIME_TYPES.IMAGE,
  video: MIME_TYPES.VIDEO,
  audio: MIME_TYPES.AUDIO,
  document: MIME_TYPES.DOCUMENT,
} as const;

export const SORT_OPTIONS = {
  DATE_DESC: "date_desc",
  DATE_ASC: "date_asc",
  NAME_ASC: "name_asc",
  NAME_DESC: "name_desc",
  SIZE_ASC: "size_asc",
  SIZE_DESC: "size_desc",
  TYPE_ASC: "type_asc",
  TYPE_DESC: "type_desc",
} as const;

export const FILTER_OPTIONS = {
  ALL: "all",
  IMAGE: "image",
  VIDEO: "video",
  AUDIO: "audio",
  DOCUMENT: "document",
} as const;
