"use client";
import { useAssetDialogStore } from "@/components/asset-dialog/asset-dialog.store";
import type { MediaAsset } from "@/components/asset-dialog/assets-dialog.types";

export function StudioUploader({
  children,
  onChange,
}: {
  children: React.ReactNode;
  onChange: (path: string) => void;
}) {
  const { openDialog } = useAssetDialogStore();

  const handleLogoClick = () => {
    openDialog({
      acceptedTypes: ["image"],
      multiple: false,
      onSelect: (assets: MediaAsset[]) => {
        onChange(assets[0]?.filePath || "");
      },
    });
  };

  return (
    <div aria-hidden onClick={() => handleLogoClick()}>
      {children}
    </div>
  );
}
