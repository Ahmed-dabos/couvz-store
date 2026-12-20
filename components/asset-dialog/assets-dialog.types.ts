import type * as React from "react";
import type { mediaAssets, mediaFolders } from "@/db/schema";
import type { UploadProgress } from "@/lib/upload-files";

// Database types
export type MediaAsset = typeof mediaAssets.$inferSelect;
export type MediaFolder = typeof mediaFolders.$inferSelect;

// Type-safe asset types
export type AssetType = "image" | "video" | "audio" | "document" | "other";

// Extended types with computed fields
export interface MediaFolderWithCount extends MediaFolder {
  mediaAssetsCount?: number;
}

// Shared interface for both hook and context
export interface AssetDialogHookReturn {
  // State
  open: boolean;
  viewMode: "grid" | "list";
  searchQuery: string;
  selectedFolderId: string | null;
  selectedAssets: string[];
  sortBy: string;
  filterType: string;
  assets: MediaAsset[];
  folders: MediaFolderWithCount[];
  assetsLoading: boolean;
  foldersLoading: boolean;
  assetsError?: unknown;
  multiple: boolean;

  // Loading states
  isCreatingFolder: boolean;
  isDeletingFolder: boolean;
  isDeletingAsset: boolean;
  isMovingAssets: boolean;
  isRenamingFolder: boolean;
  isUploading: boolean;

  // Actions
  setOpen: (open: boolean) => void;
  setViewMode: (mode: "grid" | "list") => void;
  setSearchQuery: (query: string) => void;
  setSelectedFolderId: (folderId: string | null) => void;
  setSortBy: (sort: string) => void;
  setFilterType: (type: string) => void;
  clearSelectedAssets: () => void;

  // Handlers
  handleAssetSelect: (assetId: string, forceMultiple?: boolean) => void;
  handleCreateFolder: () => void;
  handleDeleteFolder: (folderId: string) => void;
  handleRenameFolder: (folderId: string, newName: string) => void;
  handleDeleteAssets: () => void;
  handleMoveAssets: (folderId: string | null) => void;
  handleConfirmSelection: (onSelect?: (assets: MediaAsset[]) => void) => void;
  handleClose: () => void;
  getFilteredAssets: (additionalAcceptedTypes?: AssetType[]) => MediaAsset[];

  // Mutations (for direct access if needed)
  deleteAssetMutation: any;
  moveAssetsMutation: any;

  // Upload
  uploadProgress: UploadProgress | null;
  handleUploadFiles: (files: File[]) => Promise<void>;

  // Custom upload component
  customUploadComponent?: React.ReactNode;
}

// Component props
export interface AssetDialogProps {
  onSelect?: (assets: MediaAsset[]) => void;
  multiple?: boolean;
  acceptedTypes?: AssetType[];
  customUploadComponent?: React.ReactNode;
  showTrigger?: boolean;
}

export interface AssetGridProps {
  assets: MediaAsset[];
  selectedAssets: string[];
  onAssetSelect: (assetId: string) => void;
  onAssetDelete: (assetId: string) => void;
  isLoading?: boolean;
}

export interface AssetListProps {
  assets: MediaAsset[];
  selectedAssets: string[];
  onAssetSelect: (assetId: string) => void;
  onAssetDelete: (assetId: string) => void;
  isLoading?: boolean;
}

export interface AssetSidebarProps {
  folders: MediaFolderWithCount[];
  selectedFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
  onCreateFolder: () => void;
  onDeleteFolder: (folderId: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  isLoading?: boolean;
  totalAssets: number;
}

export interface AssetToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterType: string;
  onFilterChange: (type: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  selectedAssets: string[];
  onDeleteSelected: () => void;
  onClearSelection: () => void;
  isLoading?: boolean;
}

// State types
export interface AssetDialogState {
  open: boolean;
  viewMode: "grid" | "list";
  searchQuery: string;
  selectedFolderId: string | null;
  selectedAssets: string[];
  sortBy: string;
  filterType: string;
}

// Action types
export interface AssetDialogActions {
  setOpen: (open: boolean) => void;
  setViewMode: (mode: "grid" | "list") => void;
  setSearchQuery: (query: string) => void;
  setSelectedFolderId: (folderId: string | null) => void;
  setSelectedAssets: (assets: string[]) => void;
  addSelectedAsset: (assetId: string) => void;
  removeSelectedAsset: (assetId: string) => void;
  clearSelectedAssets: () => void;
  setSortBy: (sort: string) => void;
  setFilterType: (type: string) => void;
  reset: () => void;
}
