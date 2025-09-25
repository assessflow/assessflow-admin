import { create } from "zustand";
import type { ModalKey, ModalMap } from "@/components/modals/registry";

export type ModalState = {
  isOpen: boolean;
  key: ModalKey | "";
  data: unknown;
  open: <K extends ModalKey>(key: K, data: ModalMap[K]) => void;
  close: () => void;
};

/**
 * useModalStore
 *
 * Centralized modal coordination: open/close with typed payloads.
 */
export const useModalStore = create<ModalState>()((set) => ({
  isOpen: false,
  key: "",
  data: null,
  open: (key, data) => set({ isOpen: true, key, data: data ?? null }),
  close: () => set({ isOpen: false, key: "", data: null }),
}));
