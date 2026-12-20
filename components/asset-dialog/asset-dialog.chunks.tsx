"use client";

import {
  Copy01Icon,
  Delete01Icon,
  Download01Icon,
  Edit01Icon,
  File01Icon,
  FilterHorizontalIcon,
  Folder01Icon,
  FolderAddIcon,
  FolderFileStorageIcon,
  FolderOpenIcon,
  GridViewIcon,
  Image01Icon,
  ListViewIcon,
  Loading03Icon,
  More01Icon,
  MusicNote01Icon,
  ScanEyeIcon,
  Search01Icon,
  SortByUp01Icon,
  Tick01Icon,
  Upload01Icon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { cn, getPublicUrl } from "@/lib/utils";
import { ASSET_TYPES } from "./asset-dialog.constants";
import { formatFileSize, getFileType } from "./asset-dialog.libs";
import type { MediaAsset, MediaFolderWithCount } from "./assets-dialog.types";
import { useAssetDialog } from "./use-asset-dialog";

function getFileIcon(type: string) {
  switch (type) {
    case ASSET_TYPES.IMAGE:
      return Image01Icon;
    case ASSET_TYPES.VIDEO:
      return Video01Icon;
    case ASSET_TYPES.DOCUMENT:
      return File01Icon;
    case ASSET_TYPES.AUDIO:
      return MusicNote01Icon;
    default:
      return File01Icon;
  }
}

// FolderItem Component
interface FolderItemProps {
  folder: MediaFolderWithCount;
  isSelected: boolean;
  onSelect: (folderId: string) => void;
  onRename: (folderId: string, newName: string) => void;
  onDelete: (folderId: string) => void;
}

function FolderItem({
  folder,
  isSelected,
  onSelect,
  onRename,
  onDelete,
}: FolderItemProps) {
  const { openDialog } = useConfirmDialog();
  const [isRenaming, setIsRenaming] = React.useState(false);
  const [newName, setNewName] = React.useState(folder.name);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleRename = () => {
    setIsRenaming(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSaveRename = () => {
    if (newName.trim() && newName.trim() !== folder.name) {
      onRename(folder.id, newName.trim());
    } else {
      setNewName(folder.name);
    }
    setIsRenaming(false);
  };

  const handleCancelRename = () => {
    setNewName(folder.name);
    setIsRenaming(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveRename();
    } else if (e.key === "Escape") {
      handleCancelRename();
    }
  };

  const handleDeleteConfirm = () => {
    openDialog({
      title: "Delete Folder",
      description: `Are you sure you want to delete the folder "${folder.name}"?`,
      variant: "destructive",
      confirm: "Delete Folder",
      toastMessages: {
        loading: "Deleting folder...",
        success: "Folder deleted successfully",
        error: "Failed to delete folder",
      },
      onConfirm: async () => {
        await onDelete(folder.id);
      },
    });
  };

  return (
    <div className="group relative">
      {isRenaming ? (
        <div className="flex items-center gap-1">
          <Input
            className="h-6 text-sm"
            onBlur={handleSaveRename}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={handleKeyDown}
            ref={inputRef}
            size={1}
            value={newName}
          />
        </div>
      ) : (
        <>
          <Button
            className={cn(
              "w-full justify-start h-8 pr-8 transition-all",
              isSelected
                ? "bg-primary/10 text-primary border-primary/20  font-medium"
                : "hover:bg-muted/50 font-normal"
            )}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelect(folder.id);
            }}
            variant={isSelected ? "secondary" : "ghost"}
          >
            <HugeiconsIcon
              className="size-4 mr-2"
              icon={Folder01Icon}
              strokeWidth={2}
            />
            <span className="truncate">{folder.name}</span>
            <Badge className="ml-auto" variant="secondary">
              {(folder as MediaFolderWithCount).mediaAssetsCount || 0}
            </Badge>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button
                className="absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                size="sm"
                variant="ghost"
              >
                <HugeiconsIcon
                  className="size-3"
                  icon={More01Icon}
                  strokeWidth={2}
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleRename}>
                <HugeiconsIcon
                  className="size-4 mr-2"
                  icon={Edit01Icon}
                  strokeWidth={2}
                />
                Rename Folder
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={handleDeleteConfirm}
              >
                <HugeiconsIcon
                  className="size-4 mr-2"
                  icon={Delete01Icon}
                  strokeWidth={2}
                />
                Delete Folder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  );
}

export function AssetSidebar() {
  const {
    folders,
    selectedFolderId,
    assets,
    foldersLoading,
    setSelectedFolderId,
    handleCreateFolder,
    handleDeleteFolder,
    handleRenameFolder,
    handleUploadFiles,
  } = useAssetDialog();

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      handleUploadFiles(files);
    }
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="col-span-3 space-y-4 overflow-y-auto">
      <input
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        className="hidden"
        multiple
        onChange={handleFileSelect}
        ref={fileInputRef}
        type="file"
      />
      <Button className="w-full" onClick={handleUploadClick} size="lg">
        <HugeiconsIcon className="size-4" icon={Upload01Icon} strokeWidth={2} />
        Upload Files
      </Button>

      {/* Storage Usage Card */}
      {/* <div className='rounded-lg border p-6 space-y-3'>
        <h3 className='text-sm font-semibold leading-none tracking-tight flex items-center gap-2'>
          <HardDrive className='w-4 h-4' />
          Storage Usage
        </h3>

        <div className='space-y-4'>
          <div className='space-y-2'>
            <div className='flex justify-between text-sm'>
              <span>Used</span>
              <span className='font-medium'>200 MB</span>
            </div>
            <Progress value={90} className='h-2' />
            <div className='flex justify-between text-xs text-muted-foreground'>
              <span>100 GB left</span>
              <span>90% used</span>
            </div>
          </div>
        </div>
      </div> */}

      {/* Folders */}
      <div className="rounded-lg border p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold leading-none tracking-tight flex items-center gap-2">
            <HugeiconsIcon
              className="size-4"
              icon={FolderFileStorageIcon}
              strokeWidth={2}
            />
            Folders
          </h3>
          <Button
            className="p-0"
            onClick={handleCreateFolder}
            size="icon"
            variant="ghost"
          >
            <HugeiconsIcon
              className="size-4"
              icon={FolderAddIcon}
              strokeWidth={2}
            />
          </Button>
        </div>
        <div className="space-y-1">
          <Button
            className={cn(
              "w-full justify-start transition-all font-normal",
              selectedFolderId === null
                ? "bg-primary/10 text-primary border-primary/20 font-medium"
                : "hover:bg-muted/50"
            )}
            onClick={() => setSelectedFolderId(null)}
            variant={selectedFolderId === null ? "secondary" : "ghost"}
          >
            <HugeiconsIcon
              className="size-4 mr-2"
              icon={Folder01Icon}
              strokeWidth={2}
            />
            <span className="truncate">All Files</span>
            <Badge className="ml-auto" variant="secondary">
              {assets.length}
            </Badge>
          </Button>

          {foldersLoading ? (
            <div className="flex items-center justify-center py-4">
              <HugeiconsIcon
                className="size-4 animate-spin"
                icon={Loading03Icon}
                strokeWidth={2}
              />
            </div>
          ) : (
            folders.map((folder) => (
              <FolderItem
                folder={folder}
                isSelected={selectedFolderId === folder.id}
                key={folder.id}
                onDelete={handleDeleteFolder}
                onRename={handleRenameFolder}
                onSelect={setSelectedFolderId}
              />
            ))
          )}
        </div>
      </div>

      <div className="space-y-2" />
    </div>
  );
}

export function AssetToolbar() {
  const {
    searchQuery,
    filterType,
    sortBy,
    viewMode,
    selectedAssets,
    isDeletingAsset,
    setSearchQuery,
    setFilterType,
    setSortBy,
    setViewMode,
    handleDeleteAssets,
    clearSelectedAssets,
  } = useAssetDialog();

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <HugeiconsIcon
            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"
            icon={Search01Icon}
            strokeWidth={2}
          />
          <Input
            className="pl-10"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assets"
            value={searchQuery}
          />
        </div>

        <Select
          onValueChange={(value) => setFilterType(value || "")}
          value={filterType}
        >
          <SelectTrigger className="w-32 shadow-none">
            <HugeiconsIcon
              className="size-4 mr-2"
              icon={FilterHorizontalIcon}
              strokeWidth={2}
            />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="image">Image</SelectItem>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="document">Document</SelectItem>
            <SelectItem value="audio">Audio</SelectItem>
          </SelectContent>
        </Select>

        <Select
          onValueChange={(value) => setSortBy(value || "")}
          value={sortBy}
        >
          <SelectTrigger className="w-40 shadow-none">
            <HugeiconsIcon
              className="size-4"
              icon={SortByUp01Icon}
              strokeWidth={2}
            />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date_desc">Newest</SelectItem>
            <SelectItem value="date_asc">Oldest</SelectItem>
            <SelectItem value="name_asc">Name A-Z</SelectItem>
            <SelectItem value="name_desc">Name Z-A</SelectItem>
            <SelectItem value="size_asc">Smallest</SelectItem>
            <SelectItem value="size_desc">Largest</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center border rounded-lg">
          <Button
            className="border-none"
            onClick={() => setViewMode("grid")}
            size="icon"
            variant={viewMode === "grid" ? "default" : "outline"}
          >
            <HugeiconsIcon
              className="size-4"
              icon={GridViewIcon}
              strokeWidth={2}
            />
          </Button>
          <Button
            className="border-none"
            onClick={() => setViewMode("list")}
            size="icon"
            variant={viewMode === "list" ? "default" : "outline"}
          >
            <HugeiconsIcon
              className="size-4"
              icon={ListViewIcon}
              strokeWidth={2}
            />
          </Button>
        </div>

        {selectedAssets.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {selectedAssets.length === 1
                ? `${selectedAssets.length} asset selected`
                : `${selectedAssets.length} assets selected`}
            </span>
            <Button onClick={clearSelectedAssets} size="sm" variant="outline">
              Clear Selection
            </Button>
            <Button
              disabled={isDeletingAsset}
              onClick={handleDeleteAssets}
              size="sm"
              variant="destructive"
            >
              {isDeletingAsset ? (
                <HugeiconsIcon
                  className="size-4 animate-spin"
                  icon={Loading03Icon}
                  strokeWidth={2}
                />
              ) : (
                <HugeiconsIcon
                  className="size-4"
                  icon={Delete01Icon}
                  strokeWidth={2}
                />
              )}
              Delete
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AssetGrid() {
  const {
    selectedAssets,
    assetsLoading,
    handleAssetSelect,
    getFilteredAssets,
    handleUploadFiles,
  } = useAssetDialog();

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Get filtered assets (this will be called with acceptedTypes from parent)
  const filteredAssets = getFilteredAssets();

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      handleUploadFiles(files);
    }
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (assetsLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            className="aspect-square bg-muted rounded-lg animate-pulse"
            key={i}
          />
        ))}
      </div>
    );
  }

  if (filteredAssets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <input
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
          className="hidden"
          multiple
          onChange={handleFileSelect}
          ref={fileInputRef}
          type="file"
        />
        <HugeiconsIcon
          className="size-12 text-muted-foreground mb-4"
          icon={FolderOpenIcon}
          strokeWidth={2}
        />
        <h3 className="text-lg font-medium mb-2">No assets found</h3>
        <p className="text-muted-foreground mb-4">
          No assets found in the library
        </p>
        <Button onClick={handleUploadClick}>
          <HugeiconsIcon
            className="size-4 mr-2"
            icon={Upload01Icon}
            strokeWidth={2}
          />
          Upload Files
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {filteredAssets.map((asset) => (
        <AssetCard
          asset={asset}
          isSelected={selectedAssets.includes(asset.id)}
          key={asset.id}
          onSelect={() => handleAssetSelect(asset.id)}
        />
      ))}
    </div>
  );
}

export function AssetList() {
  const {
    selectedAssets,
    assetsLoading,
    handleAssetSelect,
    handleDeleteAssets,
    getFilteredAssets,
    handleUploadFiles,
  } = useAssetDialog();

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Get filtered assets (this will be called with acceptedTypes from parent)
  const filteredAssets = getFilteredAssets();

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      handleUploadFiles(files);
    }
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (assetsLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div className="h-16 bg-muted rounded-lg animate-pulse" key={i} />
        ))}
      </div>
    );
  }

  if (filteredAssets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <input
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
          className="hidden"
          multiple
          onChange={handleFileSelect}
          ref={fileInputRef}
          type="file"
        />
        <HugeiconsIcon
          className="size-12 text-muted-foreground mb-4"
          icon={FolderOpenIcon}
          strokeWidth={2}
        />
        <h3 className="text-lg font-medium mb-2">No assets found</h3>
        <p className="text-muted-foreground mb-4">
          No assets found in the library
        </p>
        <Button onClick={handleUploadClick}>
          <HugeiconsIcon
            className="size-4 mr-2"
            icon={Upload01Icon}
            strokeWidth={2}
          />
          Upload Files
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {filteredAssets.map((asset) => (
        <AssetListItem
          asset={asset}
          isSelected={selectedAssets.includes(asset.id)}
          key={asset.id}
          onDelete={() => handleDeleteAssets()}
          onSelect={() => handleAssetSelect(asset.id)}
        />
      ))}
    </div>
  );
}

// Asset Card Component
function AssetCard({
  asset,
  isSelected,
  onSelect,
}: {
  asset: MediaAsset;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const Icon = getFileIcon(getFileType(asset.mimeType));

  return (
    <div
      aria-hidden
      className={cn(
        "group relative border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md",
        isSelected && "ring-1 ring-primary bg-primary/10 dark:bg-blue-950"
      )}
      onClick={onSelect}
    >
      {isSelected && (
        <div className="absolute z-10 top-2 right-2 bg-primary text-white rounded-full p-1">
          <HugeiconsIcon className="size-3" icon={Tick01Icon} strokeWidth={2} />
        </div>
      )}

      <div className="relative aspect-square bg-muted rounded-md mb-2 flex items-center justify-center overflow-hidden">
        {getFileType(asset.mimeType) === ASSET_TYPES.IMAGE ? (
          <Image
            alt={asset.name || "asset image"}
            className="object-cover w-full h-full"
            fill
            src={getPublicUrl(asset.filePath, asset.bucketName || "studio")}
          />
        ) : (
          <HugeiconsIcon
            className="size-8 text-muted-foreground"
            icon={Icon}
            strokeWidth={2}
          />
        )}
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium truncate">{asset.name}</p>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(Number(asset.fileSize))}
        </p>
      </div>

      <AssetActions asset={asset} />
    </div>
  );
}

function AssetListItem({
  asset,
  isSelected,
  onSelect,
  onDelete,
}: {
  asset: MediaAsset;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const Icon = getFileIcon(getFileType(asset.mimeType));

  return (
    <div
      aria-hidden
      className={cn(
        "group relative border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md",
        isSelected && "ring-1 ring-primary bg-primary/10 dark:bg-blue-950"
      )}
      onClick={onSelect}
    >
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center overflow-hidden">
          {getFileType(asset.mimeType) === ASSET_TYPES.IMAGE ? (
            <Image
              alt={asset.name}
              className="w-full h-full object-cover"
              height={80}
              src={
                getPublicUrl(asset.filePath, asset.bucketName || "studio") ||
                "/placeholder.svg"
              }
              width={80}
            />
          ) : (
            <HugeiconsIcon
              className="size-6 text-muted-foreground"
              icon={Icon}
              strokeWidth={2}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{asset.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatFileSize(Number(asset.fileSize))} • {asset.fileExtension}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {isSelected && (
            <div className="bg-primary text-white rounded-full p-1">
              <HugeiconsIcon
                className="size-3"
                icon={Tick01Icon}
                strokeWidth={2}
              />
            </div>
          )}
          <AssetActions asset={asset} />
        </div>
      </div>
    </div>
  );
}

function AssetActions({ asset }: { asset: MediaAsset }) {
  const { deleteAssetMutation } = useAssetDialog();

  const handleDelete = () => {
    deleteAssetMutation.mutate(asset.id);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(asset.fileUrl || "");
      toast.success("URL copied to clipboard");
    } catch (_) {
      toast.error("Failed to copy URL");
    }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = asset.fileUrl || "";
    link.download = asset.originalName || asset.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreview = () => {
    window.open(asset.fileUrl || "", "_blank");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          className="size-6 p-0"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          size="sm"
          variant="ghost"
        >
          <HugeiconsIcon className="size-3" icon={More01Icon} strokeWidth={2} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handlePreview}>
          <HugeiconsIcon
            className="size-4 mr-2"
            icon={ScanEyeIcon}
            strokeWidth={2}
          />
          Preview
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopyUrl}>
          <HugeiconsIcon
            className="size-4 mr-2"
            icon={Copy01Icon}
            strokeWidth={2}
          />
          Copy URL
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDownload}>
          <HugeiconsIcon
            className="size-4 mr-2"
            icon={Download01Icon}
            strokeWidth={2}
          />
          Download
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
          <HugeiconsIcon
            className="size-4 mr-2"
            icon={Delete01Icon}
            strokeWidth={2}
          />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
