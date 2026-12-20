import { create } from "zustand";

interface CartModalStore {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const useCartModal = create<CartModalStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));
