"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AssetGrid,
  AssetList,
  AssetSidebar,
  AssetToolbar,
} from "./asset-dialog.chunks";
import type { AssetDialogProps } from "./assets-dialog.types";
import { useAssetDialog } from "./use-asset-dialog";

export default function AssetDialog({
  onSelect,
  multiple = false,
  acceptedTypes,
  customUploadComponent,
}: AssetDialogProps) {
  const {
    open,
    viewMode,
    selectedAssets,
    setOpen,
    clearSelectedAssets,
    handleConfirmSelection,
    assets,
  } = useAssetDialog(acceptedTypes, multiple);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      {customUploadComponent && (
        <DialogTrigger>{customUploadComponent}</DialogTrigger>
      )}
      <DialogContent className="sm:max-w-6xl h-[80vh] shadow-none rounded-xl py-4 bg-white flex flex-col">
        <DialogHeader className="mb-5">
          <DialogTitle>Upload Assets</DialogTitle>
          <DialogDescription>
            Upload your assets to the library
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
          <AssetSidebar />
          <div className="col-span-9 flex flex-col space-y-4 min-h-0">
            <AssetToolbar />
            <ScrollArea className="flex-1 overflow-y-auto border rounded-lg p-4">
              {viewMode === "grid" ? <AssetGrid /> : <AssetList />}
            </ScrollArea>
          </div>
        </div>

        {selectedAssets.length > 0 && (
          <div className="p-4 border-t bg-muted/30">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {`${selectedAssets.length} of ${assets.length} selected`}
              </span>
              <div className="flex items-center gap-2">
                <Button onClick={clearSelectedAssets} variant="outline">
                  Cancel
                </Button>
                <Button onClick={() => handleConfirmSelection()}>
                  {multiple
                    ? `${selectedAssets.length} of ${assets.length} selected`
                    : "Select an asset"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
