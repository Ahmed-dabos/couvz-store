import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { AssetType, MediaAsset } from "./assets-dialog.types";

interface AssetDialogState {
  // Dialog state
  isOpen: boolean;

  // Selection state
  selectedAssets: string[];
  multiple: boolean;
  acceptedTypes?: AssetType[];

  // Callback for when assets are selected
  onSelect?: (assets: MediaAsset[]) => void;

  // UI state
  viewMode: "grid" | "list";
  searchQuery: string;
  selectedFolderId: string | null;
  sortBy: string;
  filterType: string;
}

interface AssetDialogActions {
  // Dialog actions
  openDialog: (config: {
    onSelect: (assets: MediaAsset[]) => void;
    multiple?: boolean;
    acceptedTypes?: AssetType[];
  }) => void;
  closeDialog: () => void;

  // Selection actions
  selectAsset: (assetId: string) => void;
  deselectAsset: (assetId: string) => void;
  clearSelection: () => void;
  setSelectedAssets: (assetIds: string[]) => void;

  // UI actions
  setViewMode: (mode: "grid" | "list") => void;
  setSearchQuery: (query: string) => void;
  setSelectedFolderId: (folderId: string | null) => void;
  setSortBy: (sort: string) => void;
  setFilterType: (type: string) => void;

  // Reset
  reset: () => void;
}

interface AssetDialogStore extends AssetDialogState, AssetDialogActions {}

const initialState: AssetDialogState = {
  isOpen: false,
  selectedAssets: [],
  multiple: false,
  acceptedTypes: undefined,
  onSelect: undefined,
  viewMode: "grid",
  searchQuery: "",
  selectedFolderId: null,
  sortBy: "date_desc",
  filterType: "all",
};

export const useAssetDialogStore = create<AssetDialogStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Dialog actions
      openDialog: (config) => {
        set({
          isOpen: true,
          onSelect: config.onSelect,
          multiple: config.multiple,
          acceptedTypes: config.acceptedTypes,
          selectedAssets: [], // Reset selection when opening
        });
      },

      closeDialog: () => {
        set(initialState);
      },

      // Selection actions
      selectAsset: (assetId) => {
        const { selectedAssets, multiple } = get();

        if (multiple) {
          // Multi-select mode
          if (!selectedAssets.includes(assetId)) {
            set({ selectedAssets: [...selectedAssets, assetId] });
          }
        } else {
          // Single-select mode
          set({ selectedAssets: [assetId] });
        }
      },

      deselectAsset: (assetId) => {
        const { selectedAssets } = get();
        set({
          selectedAssets: selectedAssets.filter((id) => id !== assetId),
        });
      },

      clearSelection: () => {
        set({ selectedAssets: [] });
      },

      setSelectedAssets: (assetIds) => {
        set({ selectedAssets: assetIds });
      },

      // UI actions
      setViewMode: (viewMode) => set({ viewMode }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedFolderId: (selectedFolderId) => set({ selectedFolderId }),
      setSortBy: (sortBy) => set({ sortBy }),
      setFilterType: (filterType) => set({ filterType }),

      // Reset
      reset: () => set(initialState),
    }),
    {
      name: "asset-dialog-store",
    }
  )
);
