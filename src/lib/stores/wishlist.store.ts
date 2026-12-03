"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishlistState {
  items: string[];
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      add: (productId) =>
        set((state) =>
          state.items.includes(productId)
            ? state
            : { items: [...state.items, productId] }
        ),

      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((id) => id !== productId),
        })),

      toggle: (productId) =>
        set((state) =>
          state.items.includes(productId)
            ? { items: state.items.filter((id) => id !== productId) }
            : { items: [...state.items, productId] }
        ),

      isWishlisted: (productId) => get().items.includes(productId),

      clear: () => set({ items: [] }),
    }),
    {
      name: "ecom-wishlist-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
