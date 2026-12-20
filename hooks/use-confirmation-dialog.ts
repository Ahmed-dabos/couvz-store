import { toast } from "sonner";
import { create } from "zustand";

interface ConfirmDialogOptions {
  confirm?: string;
  confirmClassNames?: string;
  description?: string;
  onConfirm: () => Promise<void>;
  title: string;
  toastMessages?: {
    loading?: string;
    success?: string;
    error?: string;
  };
  variant?: "success" | "destructive" | "warning" | "info";
}

interface ConfirmDialogState {
  closeDialog: () => void;
  handleConfirm: () => Promise<void>;
  isLoading: boolean;
  isOpen: boolean;
  openDialog: (options: ConfirmDialogOptions) => void;
  options: ConfirmDialogOptions | null;
}

const useConfirmDialog = create<ConfirmDialogState>((set, get) => ({
  isOpen: false,
  isLoading: false,
  options: null,
  openDialog: (options) => set({ isOpen: true, options, isLoading: false }),
  closeDialog: () => set({ isOpen: false, options: null, isLoading: false }),
  handleConfirm: async () => {
    const { options, closeDialog } = get();
    if (options?.onConfirm) {
      set({ isLoading: true });

      const toastMessages = options.toastMessages || {};

      const promise = toast.promise(options.onConfirm(), {
        loading: toastMessages.loading || "Processing...",
        success: toastMessages.success || "Operation completed successfully",
        error: toastMessages.error || "Something went wrong",
      });

      promise.unwrap().finally(() => {
        set({ isLoading: false });
        closeDialog();
      });
    } else {
      closeDialog();
    }
  },
}));

export default useConfirmDialog;
