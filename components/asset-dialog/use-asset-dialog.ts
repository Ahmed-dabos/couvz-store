import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { handleFileUploads, type UploadProgress } from "@/lib/upload-files";
import { getPublicUrl } from "@/lib/utils";
import { FILTER_OPTIONS } from "./asset-dialog.constants";
import { getFileType } from "./asset-dialog.libs";
import { useAssetDialogStore } from "./asset-dialog.store";
import {
  createMediaAsset,
  createMediaFolder,
  deleteMediaAsset,
  deleteMediaFolder,
  getMediaAssets,
  getMediaFolders,
  moveMediaAssets,
  updateMediaFolder,
} from "./assets-dialog.server";
import type {
  AssetDialogHookReturn,
  AssetType,
  MediaFolderWithCount,
} from "./assets-dialog.types";

// Main hook for AssetDialog functionality
export function useAssetDialog(
  acceptedTypes?: AssetType[],
  multiple = false
): AssetDialogHookReturn {
  const queryClient = useQueryClient();
  const { openDialog } = useConfirmDialog();

  // Get store state and actions
  const {
    isOpen,
    selectedAssets,
    multiple: storeMultiple,
    acceptedTypes: storeAcceptedTypes,
    onSelect,
    viewMode,
    searchQuery,
    selectedFolderId,
    sortBy,
    filterType,
    openDialog: openStoreDialog,
    closeDialog,
    selectAsset,
    deselectAsset,
    clearSelection,
    setViewMode,
    setSearchQuery,
    setSelectedFolderId,
    setSortBy,
    setFilterType,
  } = useAssetDialogStore();

  // Use store values or fallback to props
  const dialogOpen = isOpen;
  const dialogMultiple = storeMultiple || multiple;
  const dialogAcceptedTypes = storeAcceptedTypes || acceptedTypes;

  // Upload state
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(
    null
  );
  const [isUploading, setIsUploading] = useState(false);

  // React Query hooks
  const {
    data: assets = [],
    isLoading: assetsLoading,
    error: assetsError,
  } = useQuery({
    queryKey: [
      "media-assets",
      { selectedFolderId, searchQuery, filterType, sortBy },
    ],
    queryFn: () =>
      getMediaAssets({
        folderId: selectedFolderId || undefined,
        search: searchQuery,
        filterType: filterType === FILTER_OPTIONS.ALL ? undefined : filterType,
        sortBy,
        limit: 50,
      }),
    staleTime: 5 * 60 * 1000,
    enabled: dialogOpen,
  });

  const { data: folders = [], isLoading: foldersLoading } = useQuery<
    MediaFolderWithCount[]
  >({
    queryKey: ["media-folders"],
    queryFn: () => getMediaFolders(),
    staleTime: 5 * 60 * 1000,
    enabled: dialogOpen,
  });

  // Mutations
  const createFolderMutation = useMutation({
    mutationFn: createMediaFolder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media-folders"] });
      toast.success("Folder created successfully");
    },
    onError: (error) => {
      console.error("Error creating folder:", error);
      toast.error("Failed to create folder");
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: deleteMediaFolder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media-folders"] });
      queryClient.invalidateQueries({ queryKey: ["media-assets"] });
      toast.success("Folder deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete folder");
    },
  });

  const deleteAssetMutation = useMutation({
    mutationFn: deleteMediaAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media-assets"] });
      clearSelection();
      toast.success("Asset deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete asset");
    },
  });

  const moveAssetsMutation = useMutation({
    mutationFn: ({
      assetIds,
      folderId,
    }: {
      assetIds: string[];
      folderId: string | null;
    }) => moveMediaAssets({ assetIds, folderId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media-assets"] });
      queryClient.invalidateQueries({ queryKey: ["media-folders"] });
      clearSelection();
      toast.success("Assets moved successfully");
    },
    onError: (error) => {
      toast.error("Failed to move assets");
    },
  });

  // Upload mutation
  const uploadAssetsMutation = useMutation({
    mutationFn: async (files: File[]) => {
      setIsUploading(true);
      setUploadProgress(null);

      try {
        const uploadResults = await handleFileUploads(
          files,
          setUploadProgress,
          "studio"
        );

        const assetPromises = uploadResults.map(async (result) => {
          const file = files.find((f) => f.name === result.name);
          if (!file) return null;

          const fileExt = file.name.split(".").pop() || "";
          const sanitizedName = file.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[^a-zA-Z0-9]/g, "_")
            .toLowerCase();

          return createMediaAsset({
            data: {
              name: sanitizedName,
              originalName: file.name,
              filePath: result.path,
              fileUrl: getPublicUrl(result.path, "studio"),
              bucketName: "studio",
              fileSize: file.size,
              mimeType: file.type || "application/octet-stream",
              fileExtension: fileExt,
              folderId: selectedFolderId || undefined,
            },
          });
        });

        const assets = await Promise.all(assetPromises);
        return assets.filter(Boolean);
      } finally {
        setIsUploading(false);
        setUploadProgress(null);
      }
    },
    onSuccess: (assets) => {
      queryClient.invalidateQueries({ queryKey: ["media-assets"] });
      queryClient.invalidateQueries({ queryKey: ["media-folders"] });
      toast.dismiss();
      toast.success(`Successfully uploaded ${assets?.length} file(s)`);
    },
    onError: (error) => {
      toast.dismiss();
      toast.error("Failed to upload files");
    },
  });

  // Upload handler
  const handleUploadFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;

      let filteredFiles = files;
      if (dialogAcceptedTypes && dialogAcceptedTypes.length > 0) {
        filteredFiles = files.filter((file) => {
          const fileType = getFileType(file.type);
          return dialogAcceptedTypes.includes(fileType);
        });

        if (filteredFiles.length !== files.length) {
          toast.warning(
            `${files.length - filteredFiles.length} file(s) were skipped due to type restrictions`
          );
        }
      }

      if (filteredFiles.length === 0) {
        toast.error("No valid files to upload");
        return;
      }

      try {
        await uploadAssetsMutation.mutateAsync(filteredFiles);
      } catch (_) {
        // Error is handled by mutation
      }
    },
    [dialogAcceptedTypes, uploadAssetsMutation]
  );

  // Action handlers
  const handleAssetSelect = useCallback(
    (assetId: string) => {
      if (selectedAssets.includes(assetId)) {
        deselectAsset(assetId);
      } else {
        selectAsset(assetId);
      }
    },
    [selectedAssets, selectAsset, deselectAsset]
  );

  const handleCreateFolder = useCallback(async () => {
    const name = prompt("Create a new folder");
    if (!name?.trim()) return;

    try {
      await createFolderMutation.mutateAsync({
        data: {
          name: name.trim(),
          parentFolderId: selectedFolderId || undefined,
        },
      });
    } catch (_) {
      // Error is handled by mutation
    }
  }, [selectedFolderId, createFolderMutation]);

  const handleDeleteFolder = useCallback(
    async (folderId: string) => {
      const folder = folders.find((f) => f.id === folderId);
      const folderName = folder?.name || "Unknown Folder";

      openDialog({
        title: "Delete Folder",
        description: `Are you sure you want to delete the folder "${folderName}"?`,
        variant: "destructive",
        confirm: "Delete Folder",
        toastMessages: {
          loading: "Deleting folder...",
          success: "Folder deleted successfully",
          error: "Failed to delete folder",
        },
        onConfirm: async () => {
          await deleteFolderMutation.mutateAsync({
            folderId,
          });
          if (selectedFolderId === folderId) {
            setSelectedFolderId(null);
          }
        },
      });
    },
    [
      selectedFolderId,
      setSelectedFolderId,
      deleteFolderMutation,
      folders,
      openDialog,
    ]
  );

  const updateFolderMutation = useMutation({
    mutationFn: ({ folderId, name }: { folderId: string; name: string }) =>
      updateMediaFolder({ folderId, data: { name } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media-folders"] });
      toast.success("Folder renamed successfully");
    },
    onError: (error) => {
      console.error("Error renaming folder:", error);
      toast.error("Failed to rename folder");
    },
  });

  const handleRenameFolder = useCallback(
    async (folderId: string, newName: string) => {
      try {
        await updateFolderMutation.mutateAsync({ folderId, name: newName });
      } catch (_) {
        // Error is handled by mutation
      }
    },
    [updateFolderMutation]
  );

  const handleDeleteAssets = useCallback(async () => {
    if (selectedAssets.length === 0) return;

    const isMultiple = selectedAssets.length > 1;
    const title = isMultiple
      ? "Delete Multiple Assets"
      : "Delete Confirm Title";
    const description = isMultiple
      ? "Delete Multiple Description"
      : "Delete Single Description";

    openDialog({
      title,
      description,
      variant: "destructive",
      confirm: "Delete Confirm",
      toastMessages: {
        loading: "Deleting assets...",
        success: isMultiple
          ? `Deleted ${selectedAssets.length} assets`
          : "Deleted asset",
        error: "Failed to delete assets",
      },
      onConfirm: async () => {
        await Promise.all(
          selectedAssets.map((id: string) =>
            deleteAssetMutation.mutateAsync({ assetId: id })
          )
        );
      },
    });
  }, [selectedAssets, deleteAssetMutation, openDialog]);

  const handleMoveAssets = useCallback(
    async (folderId: string | null) => {
      if (selectedAssets.length === 0) return;

      try {
        await moveAssetsMutation.mutateAsync({
          assetIds: selectedAssets,
          folderId,
        });
      } catch (_) {
        // Error is handled by mutation
      }
    },
    [selectedAssets, moveAssetsMutation]
  );

  const handleConfirmSelection = useCallback(() => {
    if (onSelect) {
      const selected = assets.filter((asset) =>
        selectedAssets.includes(asset.id)
      );
      onSelect(selected);
    }
    closeDialog();
  }, [assets, selectedAssets, onSelect, closeDialog]);

  const handleClose = useCallback(() => {
    closeDialog();
  }, [closeDialog]);

  const handleSetOpen = useCallback(
    (open: boolean) =>
      open ? openStoreDialog({ onSelect: () => {} }) : closeDialog(),
    [openStoreDialog, closeDialog]
  );

  // Filter assets based on accepted types
  const getFilteredAssets = useCallback(
    (additionalAcceptedTypes?: AssetType[]) => {
      const typesToFilter = additionalAcceptedTypes || dialogAcceptedTypes;
      if (!typesToFilter || typesToFilter.length === 0) return assets;

      return assets.filter((asset) => {
        const assetType = getFileType(asset.mimeType);
        return typesToFilter.includes(assetType);
      });
    },
    [assets, dialogAcceptedTypes]
  );

  return {
    // State
    open: dialogOpen,
    viewMode,
    searchQuery,
    selectedFolderId,
    selectedAssets,
    sortBy,
    filterType,
    assets,
    folders,
    assetsLoading,
    foldersLoading,
    assetsError,
    multiple: dialogMultiple,

    // Loading states
    isCreatingFolder: createFolderMutation.isPending,
    isDeletingFolder: deleteFolderMutation.isPending,
    isDeletingAsset: deleteAssetMutation.isPending,
    isMovingAssets: moveAssetsMutation.isPending,
    isRenamingFolder: updateFolderMutation.isPending,
    isUploading,

    // Actions
    setOpen: handleSetOpen,
    setViewMode,
    setSearchQuery,
    setSelectedFolderId,
    setSortBy,
    setFilterType,
    clearSelectedAssets: clearSelection,

    // Handlers
    handleAssetSelect,
    handleCreateFolder,
    handleDeleteFolder,
    handleRenameFolder,
    handleDeleteAssets,
    handleMoveAssets,
    handleConfirmSelection,
    handleClose,
    getFilteredAssets,

    // Mutations
    deleteAssetMutation,
    moveAssetsMutation,

    // Upload
    uploadProgress,
    handleUploadFiles,
  };
}
